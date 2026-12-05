"""Storyteller narration: Kokoro-82M (Apache-2.0) on a CPU runner.

Each sentence is synthesised whole, so intonation stays natural. Pauses are then
opened at punctuation and at "[seconds]" markers by inserting silence at the
quietest point between two words. Writes <out>/voice.wav and <out>/timing.json.
pace.rate is the target delivery in syllables per second, pauses included; the
speaking speed is adjusted until the take lands on it, up to MAX_SPEED. An unchanged script keeps its take: delete <out>/source.sha to record it again.

    python cutout/tts.py cutout/story/flannan.json cutout/audio/flannan
"""
import hashlib
import json
import re
import sys
from pathlib import Path

import numpy as np

SR = 24000
MARK = re.compile(r"\[([0-9.]+)\]")
# "[Word](/phonemes/)" fixes a pronunciation; only the word counts as script text
SAY = re.compile(r"\[([^\]]*)\]\(/[^)]*/\)")
MAX_SPEED = 1.0  # faster than this and Kokoro smears and buzzes the ends of words
QUIET = 0.008     # RMS below which a take can be cut without chopping a sound


def fade(x, n=int(SR * 0.012)):
    n = min(n, len(x) // 2)
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def sentences(text):
    """Split into (clean sentence, {word index: extra pause}, pause before)."""
    out, before = [], 0.0
    for raw in re.split(r"(?<=[.?!])\s+", text.strip()):
        words, marks = [], {}
        for token in raw.split():
            m = MARK.fullmatch(token)
            if not m:
                words.append(token)
            elif words:
                marks[len(words) - 1] = float(m.group(1))
            else:
                before += float(m.group(1))
        if words:
            out.append((" ".join(words), marks, before))
            before = 0.0
        else:
            before += sum(marks.values())
    return out


def synth(pipe, text, voice, speed):
    """Audio plus word timings (seconds from the start of this sentence)."""
    chunks, words, offset = [], [], 0.0
    for result in pipe(text, voice=voice, speed=speed):
        wav = result.audio.detach().cpu().numpy().astype(np.float32)
        for tok in result.tokens or []:
            t = tok.text.strip()
            if not t:
                continue
            glue = t.startswith("'") or t.startswith("’") or t.lower() == "n't" or t == "-"
            plain = any(c.isalnum() for c in t)
            if not plain or tok.start_ts is None or tok.end_ts is None or glue or (words and words[-1]["w"].endswith("-")):
                if words:
                    words[-1]["w"] += t
                    if tok.end_ts is not None and plain:
                        words[-1]["e"] = offset + tok.end_ts
                continue
            words.append({"w": t, "s": offset + tok.start_ts, "e": offset + tok.end_ts})
        chunks.append(wav)
        offset += len(wav) / SR
    audio = np.concatenate(chunks)
    loud = np.nonzero(np.abs(audio) > 0.004)[0]
    a, b = max(0, loud[0] - int(SR * .03)), min(len(audio), loud[-1] + int(SR * .18))
    for w in words:
        w["s"] -= a / SR
        w["e"] -= a / SR
    take = fade(audio[a:b])
    n = min(len(take), int(SR * .07))  # let the last sound die away softly
    take[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return take, words


def open_pauses(audio, words, pauses):
    """Insert silence after chosen words, cutting where the signal is quietest."""
    cuts = []
    for i, length in sorted(pauses.items()):
        if i >= len(words) - 1 or length <= 0:
            continue
        lo = int(max(0, words[i]["e"] - .06) * SR)
        hi = int(min(len(audio) / SR, words[i + 1]["s"] + .06) * SR)
        if hi - lo < 240:
            hi = min(len(audio), lo + 480)
        power = np.convolve(audio[lo:hi] ** 2, np.ones(240) / 240, "same")
        if np.sqrt(max(0.0, float(power.min()))) > QUIET:
            continue  # the words run together here: keep the natural delivery
        cuts.append((lo + int(np.argmin(power)), i, length))
    parts, last = [], 0
    for at, _, length in cuts:
        parts += [fade(audio[last:at]), np.zeros(int(SR * length), np.float32)]
        last = at
    parts.append(fade(audio[last:]))
    for _, i, length in cuts:
        for j in range(i + 1, len(words)):
            words[j]["s"] += length
            words[j]["e"] += length
    return np.concatenate(parts), words


def syllables(word):
    """Rough English syllable count, enough to steady the delivery rate."""
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return 0
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    return max(1, n)


def perform(pipe, story, speed):
    """One full take. Returns audio, beats, narration end and inserted silence."""
    voice, pace = story["voice"], story["pace"]
    lead = pace.get("lead", 0.5)
    audio, clock, beats = [np.zeros(int(SR * lead), np.float32)], lead, []
    inserted = 0.0

    def silence(seconds):
        nonlocal clock, inserted
        n = int(SR * seconds)
        audio.append(np.zeros(n, np.float32))
        clock += n / SR
        inserted += n / SR

    for b, beat in enumerate(story["beats"]):
        if b:
            silence(pace["beat"])
        words, start = [], clock
        for k, (text, marks, before) in enumerate(sentences(beat["text"])):
            if k:
                silence(pace["sentence"])
            silence(before)
            wav, local = synth(pipe, text, voice, speed * beat.get("tempo", 1.0))
            pauses = {i: pace["comma"] for i, w in enumerate(local) if w["w"].endswith((",", ";", ":"))}
            for i, extra in marks.items():
                # marker indices count script words; match them to spoken words
                target = text.split()[i].strip(".,?!;:").lower()
                found = [j for j, w in enumerate(local) if w["w"].strip(".,?!;:").lower() == target]
                if found:
                    j = min(found, key=lambda q: abs(q - i))
                    pauses[j] = pauses.get(j, 0) + extra
                else:
                    print(f"warning: pause marker after '{target}' not matched")
            before_len = len(wav)
            wav, local = open_pauses(wav, local, pauses)
            inserted += (len(wav) - before_len) / SR
            words += [{"w": w["w"], "s": round(clock + w["s"], 3), "e": round(clock + w["e"], 3)} for w in local]
            audio.append(wav)
            clock += len(wav) / SR
        if not words:
            raise SystemExit(f"no word timings for beat {beat['id']}")
        beats.append({"id": beat["id"], "start": round(start, 3), "end": round(clock, 3), "words": words})
    return audio, beats, clock, inserted


def main(story_file, out_dir):
    story = json.loads(Path(story_file).read_text())
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    voice, pace = story["voice"], story["pace"]
    spoken = json.dumps([voice, pace, story["beats"], MAX_SPEED], sort_keys=True, ensure_ascii=False)
    key = hashlib.sha256(spoken.encode()).hexdigest()
    stamp = out / "source.sha"
    if (out / "voice.wav").exists() and stamp.exists() and stamp.read_text().strip() == key:
        print(f"{story['id']}: narration unchanged, keeping the current take")
        return
    import soundfile as sf
    from kokoro import KPipeline

    pipe = KPipeline(lang_code="b" if voice.startswith("b") else "a")
    speed, target = min(pace["speed"], MAX_SPEED), pace.get("rate")
    count = sum(syllables(w) for beat in story["beats"] for w in SAY.sub(r"\1", MARK.sub("", beat["text"])).replace("-", " ").split())
    best = None
    for _ in range(5 if target else 1):
        audio, beats, clock, inserted = perform(pipe, story, speed)
        span = clock - pace.get("lead", 0.5)
        rate = count / span
        print(f"speed {speed:.3f}: {rate:.2f} syllables/s over {span:.1f}s")
        off = abs(rate - target) if target else 0
        if best is None or off < best[0]:
            best = (off, speed, rate, audio, beats, clock)
        if not target or off / target < 0.025:
            break
        # only the spoken part stretches with speed; the inserted silence does not
        speech, wanted = span - inserted, max(1.0, count / target - inserted)
        nudged = min(MAX_SPEED, max(0.8, speed * speech / wanted))
        if abs(nudged - speed) < 0.005:
            break
        speed = nudged
    _, speed, rate, audio, beats, clock = best
    tail = pace.get("tail", 2.2)
    audio.append(np.zeros(int(SR * tail), np.float32))
    clock += tail
    sf.write(out / "voice.wav", np.concatenate(audio), SR, subtype="PCM_16")
    timing = {"duration": round(clock, 3), "voice": voice, "speed": round(speed, 3), "rate": round(rate, 2), "beats": beats}
    (out / "timing.json").write_text(json.dumps(timing, indent=1))
    stamp.write_text(key + "\n")
    print(f"{story['id']}: {clock:.1f}s, voice {voice}, speed {speed:.3f}, {rate:.2f} syllables/s")


if __name__ == "__main__":
    main(*sys.argv[1:3])
