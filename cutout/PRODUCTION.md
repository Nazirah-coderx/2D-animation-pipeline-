# AFTERLIGHT: cutout puppet Shorts, handoff notes

Branch `claude/afterlight-cutout-v2`, built on top of `chatgpt/free-cutout-puppet-engine`.
The earlier PixiJS proof (`index.html`, `app.js`) is left as it was. These films do not use it.

## Pipeline
| step | file |
|---|---|
| script drafts from a short request (Groq) | `write.py` -> `samples/` |
| one story: script, pacing, ambient chords, YouTube text, shot list | `story/<id>.json` |
| narration (Adam) + word timings (GitHub Actions, Kokoro) | `tts.py` -> `audio/<id>/` |
| puppet rig (IK legs/arms, seamless limbs, expressions) | `engine/puppet.js` |
| environments | `engine/world.js` |
| shot library, lighthouse set | `engine/shots.js` |
| shot library, ship set | `engine/shots-sea.js` |
| shot library, valley set (parables: villagers, crops, caravan, flood) | `engine/shots-valley.js` |
| shot library, gold set (Mali, Sahara, old Cairo, 1324) | `engine/shots-gold.js` |
| timeline, transitions, captions, grade | `engine/film.js` |
| soft ambient pad, sea/wind/rain, effects, mix (every film trimmed to -14.2 LUFS) | `sound.py` |
| 1440x2560 30 fps render (headless Chromium + ffmpeg) | `render.mjs` |

    id=flannan
    STORY=$id node cutout/render.mjs info out/shots.json
    python3 cutout/sound.py cutout/story/$id.json cutout/audio/$id out/shots.json out/mix.wav
    STORY=$id node cutout/render.mjs film out/$id.mp4 out/mix.wav
    STORY=$id node cutout/render.mjs stills out/frames 1.6 14.4 22.1   # inspect before shipping

## A new story
Script shape, sentence style and delivery: `STORY_STYLE.md`.
A first draft can be written automatically: add a request file (`requests/README.md`) and the
script writer (`write.py`, Groq, secret `GROQ_API_KEY`) saves and narrates a draft in
`samples/`. To film a draft, move it to `story/<id>.json` and add its ambient chords,
YouTube text and shot list.
1. Copy a story file. Write `beats`; `[0.3]` inside text adds a pause of that many seconds.
2. Push. The narration workflow records any story whose script, voice or pace changed.
3. List shots as `[beat, word or null, shot, {params}?, "dissolve" or "dip"?]`.
   A word spec is `word`, `word#2`, or `word+0.4`. Every shot name must exist in `SHOT_LIBRARY`.
   A subject with no suitable shot needs a new one drawn: add it to a `shots-*.js` file with
   its `sea`, `rain` and `cues` so the sound follows. The renderer stops on unknown names.
4. Render stills of every shot and look at them.

## YouTube upload
Actions -> "AFTERLIGHT render Short" -> Run workflow (the button appears once this workflow is
on `main`). `publish` is off by default and every push renders without publishing.
With `publish` on and one story id, the job creates a release: title = YouTube title,
notes = description, asset = `video.mp4`. A story that already has a release is refused.
A Zap, created by the channel owner, does the upload:

| Zap step | setting |
|---|---|
| trigger | GitHub "New Release", repo `Raman-Oz9/2d-animation-engine` |
| action | YouTube "Upload Video", account = the Lorelit channel |
| Title | release `name` |
| Description | release `body` |
| Video | `https://github.com/Raman-Oz9/2d-animation-engine/releases/download/<tag_name>/video.mp4` |
| Made for kids | no |
| Category | Education |
| Privacy | private for the first upload; public once it has been checked |

Never publish a test render.

## Scheduled posting
`.github/workflows/afterlight-schedule.yml` runs daily from `main` and posts the first story in
`queue.json` "approved" that has no release yet, once `every_days` have passed since the last
post (`schedule.py`). Add a story id there only after the channel owner has watched it and said
yes. An empty list posts nothing. Run it by hand with `dry_run` on to see what it would do.

## Rules
- Shots start on narration words, so a new voice take re-times itself.
- Facts, Flannan Isles: the Archtor saw no light on 15 Dec 1900; relief arrived 26 Dec;
  Superintendent Muirhead concluded a large sea swept the men away and that McArthur went out
  in shirt sleeves. No invented logbook entries, no overturned chair. Wave and run = theory.
- Facts, Mary Celeste: left New York 7 Nov 1872 for Genoa; 10 aboard; found 4/5 Dec near the
  Azores by the Dei Gratia; 1,701 barrels of alcohol (9 found empty); about 3.5 ft of water;
  one pump apart; the only boat gone; last log 25 Nov near Santa Maria. No Conan Doyle
  inventions, no invented log text. The portraits are generic period silhouettes, not
  likenesses. The people leaving in the boat = theory.

## Valley set
`story/seed.json` (One Bag of Seed) is an invented parable. Each family keeps one colour:
first = rust, second = blue, third = gold. Valley outfits set `skin`, which also turns the
rig to a true three-quarter view (near arm behind the chest); older outfits draw as before.

## Gold set
`story/musa.json` (The King Of Gold) is history. Sources: al-Umari's account, written about twelve
years after the 1324 visit (worldhistorycommons.org), for the seat beside the sultan, the fall in
the price of gold and its lasting about twelve years; afromythos.com/empires/mansa-musa-hajj
for the refusal to kiss the ground, gifts to officers, shirt prices, the borrowing at 700 for 300
and the 1375 Catalan Atlas. Caravan size and the size of the price effect are debated. The map is
original art, not a copy of the Atlas; no figure is a likeness.

## Roanoke set
`story/roanoke.json` (The Lost Colony) is history. Sources: John White's account of his 1590 return
(excerpt at encyclopediavirginia.org) for the fire, the trumpet, CRO, the agreed code and cross,
CROATOAN without a cross, the houses taken down and his relief; nps.gov/fora (1587 and 1590
voyage pages) for 118 people, Virginia Dare, the dates, the Armada delay and the storm. What
happened to the settlers is not proven, and the film says so. The map is original art; the village
scene is labelled as theory; no figure is a likeness.

## Camera and finish
- Output is 1440x2560 (`SCALE=1` renders 1080x1920).
- Every shot keeps gliding under its keyed camera move; hard cuts settle with a small punch-in, and
  `hit`, `crash`, `thunder` and `thud` cues of gain .18 or more jolt the camera.
- Shot transitions: `dissolve`, `dip`, `push` (zoom through) and `whip` (smeared pan).
- Depth: `softLayer` for out-of-focus layers, `foreground` framing, `fogBank`, `lensMotes`, `sunRays`.
- The narrator is only ever compressed and limited, never saturated.

## Limits
- Narrator-led films: no lip-sync.
- Art exists for five sets (lighthouse, ship, valley, gold, Roanoke). Automation covers narration, timing, sound, render and upload;
  a new subject still needs its scenes drawn and checked.
