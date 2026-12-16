"""Automatic script writer: turns a short request into a narration-ready story.

A request is a text file in cutout/requests/. The script follows STORY_STYLE.md,
is checked by rules here (and sent back for another try if it breaks them), and
is saved as a draft in cutout/samples/<id>.json. Drafts are narrated, never
rendered or published: read it first.

    GROQ_API_KEY=... python cutout/write.py cutout/requests/seed.txt
"""
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
URL = "https://api.groq.com/openai/v1/chat/completions"
# first that answers wins; override with GROQ_MODEL when Groq renames or retires one
MODELS = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"]
PACE = {"speed": 1.2, "rate": 4.35, "comma": 0.03, "sentence": 0.12, "beat": 0.2, "lead": 0.12, "tail": 1.9}
# signature lines of the owner's reference video: borrow the rhythm, never the sentences
BORROWED = ["chicken explains", "and just like that", "everyone is poor. everyone is hungry",
            "the third group has a different idea", "every coin, every house", "you see, the"]
MAX_SENTENCE = 24
ATTEMPTS = 4
EXAMPLE = ROOT / "samples" / "fishing-net.json"
EXAMPLE_PLAN = ("Object: a fishing net. Same start: a storm leaves everyone with nothing but one net. Sellers get a week of food. "
                "Waders get a daily meal. The third group sees that nets lie idle at night and rents them for fish, which costs "
                "owners nothing they notice. Idle nets double the catch, the catch buys more nets and boats, boats empty the "
                "shallows, so both other groups must work on the boats. Ending: the same net, but only some own boats.")

PARABLE = """
Make the parable hold up:
- The hook asks about something real (money, work, time, skill) and names the one everyday object that will explain it.
- Start from one event that leaves everyone equal. Then each person receives that same object.
- Follow three GROUPS of ordinary people. The first uses it up. The second uses it sensibly and just gets by.
  The third spots something the others overlook and offers them a deal that costs the third group little.
- The turn is that deal, said out loud, then one short line contrasting what each side wanted.
- Show how the deal compounds over weeks and months with concrete things that can be counted, and what it
  slowly does to the other two groups. Every step must follow from the one before it.
- Nobody and nothing appears once and vanishes. The ending says plainly where all three groups ended up.
"""
VOICE = """
Write the way a sharp friend tells it: concrete actions and objects a camera could show, plain verbs.
No poetry, no talking weather, animals or objects, no wise sayings, no filler adjectives, no moral speech.
"""
EDITOR = ("Now act as a hard-to-please script editor. Look for gaps in logic, anything the viewer could not "
          "picture, flowery or vague lines, a weak turn, and an ending that does not answer the opening question. "
          "Rewrite the whole script to fix them, keeping the same length and every rule above.")
SCHEMA = {
    "type": "object", "additionalProperties": False, "required": ["plan", "title", "beats"],
    "properties": {
        # written first, so the story is worked out before it is worded
        "plan": {"type": "string"},
        "title": {"type": "string"},
        "beats": {"type": "array", "items": {
            "type": "object", "additionalProperties": False, "required": ["id", "text"],
            "properties": {"id": {"type": "string"}, "text": {"type": "string"}}}},
    },
}


def read_request(path):
    """`key: value` lines, then optional `facts:` followed by one fact per line."""
    req, facts, in_facts = {"type": "story", "words": ""}, [], False
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        m = re.match(r"(idea|type|words|model|facts)\s*:\s*(.*)$", line, re.I)
        if m and m.group(1).lower() == "facts":
            in_facts = True
            if m.group(2):
                facts.append(m.group(2))
        elif m and not in_facts:
            req[m.group(1).lower()] = m.group(2).strip()
        elif in_facts:
            facts.append(line.lstrip("-* ").strip())
        else:
            raise SystemExit(f"{path.name}: cannot read the line '{line}'. Use idea:, type:, words:, model: or facts:")
    if not req.get("idea"):
        raise SystemExit(f"{path.name}: add a line starting with 'idea:'")
    req["type"] = req["type"].lower()
    if req["type"] not in ("story", "true"):
        raise SystemExit(f"{path.name}: type must be 'story' (made up) or 'true'")
    if req["type"] == "true" and not facts:
        raise SystemExit(f"{path.name}: a true story needs a 'facts:' list. The writer may not invent facts.")
    words = req["words"] or ("120" if req["type"] == "true" else "200")
    if not words.isdigit() or not 60 <= int(words) <= 400:
        raise SystemExit(f"{path.name}: words must be a number from 60 to 400")
    req["words"], req["facts"] = int(words), facts
    return req


def prompts(req):
    system = (
        "You write narration scripts for vertical short videos, read aloud by one narrator.\n"
        "Follow this style guide.\n\n" + (ROOT / "STORY_STYLE.md").read_text(encoding="utf-8") +
        "\nOutput JSON only: a title, and 6 to 14 beats. A beat is one scene of one to five sentences, "
        "with a short one-word lowercase id. The text is only what the narrator says: no stage directions, "
        "no headings, no emoji, no digits, no square brackets. Never use these phrases: "
        + "; ".join(f'"{p}"' for p in BORROWED) + ".\n" + VOICE
    )
    low, high = round(req["words"] * .88), round(req["words"] * 1.12)
    user = f"Idea: {req['idea']}\nTotal length: between {low} and {high} words."
    if req["type"] == "true":
        user += ("\nThis is a TRUE story. Use only the facts below. Do not add any name, number, date, "
                 "quote, motive or event that is not in them. If something is unknown, leave it out "
                 "or say it is unknown. The seven-part shape may be loosened to fit the facts.\nFacts:\n"
                 + "\n".join(f"- {f}" for f in req["facts"]))
    else:
        user += "\nThis is an invented parable. Use no real people, brands or events.\n" + PARABLE
    return system, user


def opening(req):
    """System rules, one worked example with its plan, then the real request."""
    system, user = prompts(req)
    messages = [{"role": "system", "content": system}]
    if req["type"] == "story" and EXAMPLE.exists():
        beats = json.loads(EXAMPLE.read_text(encoding="utf-8"))["beats"]
        words = sum(len(b["text"].split()) for b in beats)
        shown = {"plan": EXAMPLE_PLAN, "title": "One Fishing Net", "beats": beats}
        messages += [
            {"role": "user", "content": "Idea: why some people work all day and stay broke, told with one fishing net\n"
                                        f"Total length: about {words} words.\nThis is an example of the quality wanted."},
            {"role": "assistant", "content": json.dumps(shown, ensure_ascii=False)}]
        user += ("\nMatch the example's clarity and cause-and-effect, but invent a different setting, a different deal "
                 "and your own sentences. In 'plan', first work out why each step causes the next, why the others accept "
                 "the deal, and how the ending answers the opening question.")
    return messages + [{"role": "user", "content": user}]


def copied(text):
    """Five-word runs lifted from the worked example."""
    if not EXAMPLE.exists():
        return []
    def runs(t):
        w = re.findall(r"[a-z']+", t.lower().replace("’", "'"))
        return {" ".join(w[i:i + 5]) for i in range(len(w) - 4)}
    source = " ".join(b["text"] for b in json.loads(EXAMPLE.read_text(encoding="utf-8"))["beats"])
    return sorted(runs(text) & runs(source))


def problems(draft, req):
    """Every rule the draft breaks, worded so the writer can fix it."""
    found = []
    beats = draft.get("beats") or []
    if not 6 <= len(beats) <= 14:
        found.append(f"use 6 to 14 beats, not {len(beats)}")
    text = " ".join(str(b.get("text", "")) for b in beats)
    count = len(text.split())
    low, high = round(req["words"] * .85), round(req["words"] * 1.15)
    if not low <= count <= high:
        found.append(f"the script has {count} words; it needs {low} to {high}")
    if re.search(r"\d", text):
        found.append("write every number as words, with no digits")
    if re.search(r"[\[\]{}<>*#_]", text):
        found.append("remove brackets, markup and symbols")
    for s in re.split(r"(?<=[.?!])[\"'”’]?\s+", text):
        if len(s.split()) > MAX_SENTENCE:
            found.append(f"split this long sentence: '{s}'")
    plain = text.lower().replace("’", "'")
    found += [f"do not use the phrase '{p}'" for p in BORROWED if p in plain]
    lifted = copied(text)
    if lifted:
        found.append("use your own sentences, not the example's: " + "; ".join(lifted[:3]))
    if beats and "?" not in str(beats[0].get("text", "")):
        found.append("the first beat must open with a question")
    if any(not str(b.get("text", "")).strip() for b in beats):
        found.append("no beat may be empty")
    return found


def post(body, key):
    request = urllib.request.Request(URL, json.dumps(body).encode(), {
        "Authorization": f"Bearer {key}", "Content-Type": "application/json", "User-Agent": "afterlight-writer/1"})
    with urllib.request.urlopen(request, timeout=120) as response:
        return json.load(response)


def ask(messages, key, models):
    """One draft from the first available model, waiting out the free-plan rate limit."""
    for model in models:
        body = {"model": model, "messages": messages, "temperature": .85, "max_completion_tokens": 4500,
                "response_format": {"type": "json_schema",
                                    "json_schema": {"name": "script", "strict": True, "schema": SCHEMA}}}
        if "gpt-oss" in model:
            body["reasoning_effort"] = "medium"
        elif "qwen" in model:
            # thinking must not be mixed into the JSON reply
            body["reasoning_effort"], body["reasoning_format"] = "low", "hidden"
        for wait in (20, 45, 65, None):
            try:
                reply = post(body, key)
                return json.loads(reply["choices"][0]["message"]["content"]), model
            except urllib.error.HTTPError as e:
                detail = e.read().decode(errors="replace")[:400]
                if e.code in (401, 403):
                    raise SystemExit(f"Groq refused the key (HTTP {e.code}). Check the GROQ_API_KEY secret. {detail}")
                if e.code == 429 or e.code >= 500:
                    if wait is None:
                        print(f"{model}: still unavailable (HTTP {e.code})")
                        break
                    after = e.headers.get("retry-after", "") if e.headers else ""
                    pause = min(90.0, float(after)) if re.fullmatch(r"[\d.]+", after) else wait
                    print(f"{model}: HTTP {e.code}, waiting {pause:.0f}s")
                    time.sleep(pause)
                    continue
                print(f"{model}: HTTP {e.code} {detail}")
                break
            except (urllib.error.URLError, TimeoutError, KeyError, ValueError) as e:
                print(f"{model}: {e}")
                break
    raise SystemExit("no Groq model returned a script; see the messages above")


def write(req, key, models):
    start = opening(req)
    messages = start
    for attempt in range(1, ATTEMPTS + 1):
        draft, model = ask(messages, key, models)
        faults = problems(draft, req)
        if not faults:
            return polish(start, draft, model, req, key, models)
        print(f"attempt {attempt} rejected: " + " | ".join(faults))
        # keep the conversation short: the free plan counts every token
        messages = start + [
            {"role": "assistant", "content": json.dumps(draft, ensure_ascii=False)},
            {"role": "user", "content": "Rewrite the whole script and fix these problems:\n- " + "\n- ".join(faults)}]
    raise SystemExit(f"no draft passed the checks after {ATTEMPTS} attempts")


def polish(start, draft, model, req, key, models):
    """One editor pass over a passing draft; the draft survives if the edit fails or breaks a rule."""
    messages = start + [{"role": "assistant", "content": json.dumps(draft, ensure_ascii=False)},
                          {"role": "user", "content": EDITOR}]
    try:
        better, editor = ask(messages, key, models)
    except SystemExit as e:
        print(f"editor pass skipped: {e}")
        return draft, model
    faults = problems(better, req)
    if faults:
        print("editor pass discarded: " + " | ".join(faults))
        return draft, model
    return better, editor


def main(request_file):
    path = Path(request_file)
    story_id = re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-")
    if not story_id:
        raise SystemExit("give the request file a name made of letters or numbers")
    if (ROOT / "story" / f"{story_id}.json").exists():
        raise SystemExit(f"'{story_id}' is already a finished story; rename the request file")
    out = ROOT / "samples" / f"{story_id}.json"
    req = read_request(path)
    stamp = hashlib.sha256(json.dumps(req, sort_keys=True).encode()).hexdigest()[:16]
    if out.exists():
        old = json.loads(out.read_text(encoding="utf-8"))
        if "request" not in old:
            raise SystemExit(f"{out.name} was written by hand; rename the request file")
        if old["request"] == stamp:
            print(f"{story_id}: request unchanged, keeping the current script")
            return
    key = os.environ.get("GROQ_API_KEY", "").strip()
    if not key:
        raise SystemExit("GROQ_API_KEY is not set. Add it as a repository secret named GROQ_API_KEY.")
    # a request may name its model, to compare writers; no fallback then, so the comparison stays honest
    chosen = req.get("model") or os.environ.get("GROQ_MODEL", "").strip()
    draft, model = write(req, key, [chosen] if chosen else MODELS)
    beats, seen = [], set()
    for i, b in enumerate(draft["beats"], 1):
        beat_id = re.sub(r"[^a-z0-9]+", "", b["id"].lower()) or f"beat{i}"
        beat_id = f"{beat_id}{i}" if beat_id in seen else beat_id
        seen.add(beat_id)
        beats.append({"id": beat_id, "text": " ".join(b["text"].split())})
    story = {"id": story_id, "title": draft["title"].strip(), "kind": req["type"], "request": stamp,
             "writer": model, "voice": "am_liam", "pace": PACE, "beats": beats}
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(story, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    note = "  CHECK EVERY FACT before using it." if req["type"] == "true" else ""
    print(f"\n{story['title']}  ({model}){note}\n")
    print("\n".join(b["text"] for b in beats))


if __name__ == "__main__":
    main(sys.argv[1])
