# Video pipelines in this repo

This repo makes narrated story videos in two ways. When asked to make a video, pick one
(ask which if it isn't clear) and follow its own notes.

## A. AFTERLIGHT cutout puppet Shorts (2D, the default)

Lives in `cutout/`. Story files, shot libraries, narration and render all run from the repo,
and the render runs on GitHub Actions (headless Chromium + ffmpeg), not on a local machine.

- Read `cutout/PRODUCTION.md` (pipeline, steps, rules) and `cutout/STORY_STYLE.md` (how a
  script is told) before writing a story.
- A story is `cutout/story/<id>.json`. Every shot name must exist in `SHOT_LIBRARY`.
- Narration (Kokoro, voice `am_adam`) is recorded by the "Make video" workflow, which reads
  `cutout/make.txt` (`<story id> narrate` or `<story id> render`).
- Never publish a test render. Add a story id to `cutout/queue.json` "approved" only after
  the channel owner has watched it and said yes.
- True stories: use only checked facts the owner lists. No invented details.

### Cozy Trio doodle cast (2.5D, landscape only) - the current way to show the Cozy Trio

The Cozy Trio (blue beanie, purple bun, gray curls) are hand-inked 2.5D doodle characters drawn
by code, not sprites. Positions live in 3D, the drawing is flat ink and colour, so they turn,
walk, sit and act from any angle. Files in `cutout/engine/`: `doodle-ink.js` (line boil, shading,
projection), `doodle-head.js` (head, hair, beanie, bun, 15 expressions in `EXPR`, `exprAt`),
`doodle-body.js` (hoodie, IK arms/legs, sneakers, walk/run/sit, `POSES`, `drawChar`),
`shots-doodle.js` (shots `ddStop`, `ddCard`, `ddTalk`, `ddAlone`, `ddParted`, `ddStroll`,
`ddStand2`, plus test sheets `ddHeads`, `ddFaces`, `ddStand`, `ddWalk`, `ddClose`, `ddPoses`,
`ddSit`). Charts and cards come from `shots-cozy.js` (`czGapBars`, `window.ZY`).

- `drawChar(c, who, {x, y, k, yaw, amt, phase, run, sit, crouch, pose, pose2, pm, hy, hp, hr,
  ex, talk, arms, feet, seed})`. `yaw` 0 faces camera, +1.5 faces screen-right. Walk: `amt` 1,
  `phase = t / 1.1`, ground speed `130 * k / (.55 * 1.1)` px/s so feet do not slide.
- Expressions: `exprAt([[0,'neutral'],[3.2,'joy']], t, seed)` eases between presets and blinks.
  Pose names: idle, pocket, point, pointUp, wave, shrug, think, chin, scratch, cheer, crossed,
  hold, hips, open, face, lapHands.
- Keep the three designs as in `.claude/skills/blender-story-shorts/references/character_refs/`.
  Global names are prefixed `dd`/`D` so they do not clash with other engine files (`mix`, `ink`,
  `shape`, `hull`, `SKIN`, `CAST` already exist elsewhere).
- Worked example: `story/likinggap-doodle.json` (Life in Lines). Check with
  `STORY=<id> node cutout/render.mjs stills <dir> t1 t2 ...`; a full local silent render takes
  about 4x the video length. Story ids for the workflow must match `^[a-z0-9-]+$`.

### World kit (layered 2.5D locations for the doodle cast) - use this, never a flat backdrop

Files in `cutout/engine/`: `scene-kit.js` (layout `FLR/CK`, `aim`, `follow`, `wplate` cached plates, time-of-day `TOD`, props, `carSide`, `npc`),
`scene-street.js` (`streetScene`), `scene-rooms.js` (`roomScene`: living, kitchen, bedroom, lab, dorm), `scene-road.js`
(`roadScene` highway, `carScene` car-interior cutaway with scenery rushing past), `shots-world.js` (the shot `wsAct`).
Walk cycle is 0.82 s (`WTC` in shots-world.js); ground speed follows it so feet do not slide.
Worlds are stacks of depth layers (sky .03 ... wall .88, back props .96, floor 1, foreground 1.3), painted once into plates, with
live traffic, window light shafts, lamp glows (night = multiply + glows). Portrait and landscape use the same code (`WL`).

`wsAct` params: `scene` (street, living, kitchen, bedroom, lab, dorm, road, car), `tod` (day, golden, dusk, night, indoorWarm),
`cast` list, `cam` keys `[time|word|'end', target, up, zoom, roll]`, optional `track` (camera follows walkers, `lead`, `lag`),
`card {text, at, up, tone, x}`, `chart {...}`, `car {x0, v, riders}` (exterior driving).
- Cast item: `who` blue|purple|gray or faceless extras `n1..n6` (jackets and button shirts, never the trio's hoodies; outfits via `outfit`, `pants`, `shoe` in `NPCS`); place with `x` or `at` landmark (+`dx`); `sit`, `walk`, `dir`, `yaw`,
  `pose`, `ex` (`'smile'` or `['base',[wordOrSec,'expr']...]`), `talk`, `hp/hy/hr`, `k` (scale), `z` (draw order). Any mix is fine:
  one, two or all three of the trio, with or without extras. Use close-ups (zoom 1.5-2.3) often.
- Camera targets: a number, `'cast'`, `'@i'` (cast member i), a scene landmark (sofa, table, bed, board, bench, window, door, car, driver...).
- Cards sit at world height `up` (about 560 for close-ups, 700 for standing people at zoom ~1.1).
- Words used as time specs must appear mid-sentence in the beat (not punctuated at the end) and exist in the beat text.
- Check with `STORY=<id> SCALE=.5 node cutout/render.mjs stills <dir> t1 t2 ...`; make a wide story (`"format":"wide"`) and a portrait copy.
- Worked example: `story/likinggap-world.json` (landscape) and `likinggap-world-p.json` (portrait).

More locations (`scene-more.js`, same `wsAct` shot, use these instead of repeating street/living/kitchen):
- Rooms: `cafe` {counter 700, table 1900, window 3000, door 3700, menu}, `restaurant` {booth 900, table 2100, bar 3000, kitchen 3600, window 1500}, `office` {desk 800, printer 1300, cooler 1700, board 2500, window 3300, door 100}, `classroom` {teacher 700, board 1300, desks 2500, window 3300, door 100}, `library` {shelves 800, table 1900, desk 2800, window 3200, door 3800}, `gym` {mirror 1000, bench 1900, treadmill 2400, rack 3300, door 3900}, `subway` (moving tunnel lights; seat 1000, pole 1700, door 2300, window 3200), `market` {fridge 400, aisle 1000, produce 2200, checkout 3200, door 3900}.
- Outdoor (default tod `day`): `park` {bench 1500, fountain 2600, bench2 3500, tree 500, lamp 3000}, `beach` {palm 600, umbrella 1400, towel 1850, sea 2400, umbrella2 3300}, `rooftop` {tank 500, rail 1500, bench 2000, ac 2550, door 3400}.
- Add a new room by adding a `WROOMS` entry (data: wall colour/pattern brick|panel|stripe|tile|plain, floor wood|tile|carpet|checker, items `[kind, x, back|mid|fg|wall|floor, opts]`) and, if needed, props in `WPROP`/`WALLP`. Vary the location from shot to shot and from script to script.

The older flat-sprite shots (`czStop`, `czWalk`, ... in `shots-cozy.js`, art in `cutout/art/cozy/`,
`story/cozytest.json`, `story/likinggap.json`) are superseded by the doodle cast and kept only for
reference.

### Sound design (automatic plus hand-placed) - important to the owner
`cutout/sound.py` mixes voice, music and effects; `wsAct` (shots-world.js `cues`) writes the cues. Automatic: a whoosh on every
cut, footsteps for walkers, pop/tick/thud when a card lands (by tone), and cartoon reactions on expression changes (alarm = gasp +
sting, sad = bwomp, laugh = boing, joy = sparkle). Hand-placed per shot: `"sfx":[[name, wordOrSeconds, gain, pan, length]]` with
duum (big DUUUMM, shakes the camera), bassdrop, boomsus, rise, swell, sting, scratch, wah, bwomp, slidewhistle, rimshot, boing, bonk,
gulp, clink, key, knock, zap, squeak, gasp, heart, tick, ding, sparkle, creak. Use dramatic hits (duum, bassdrop, boomsus) for
surprises and funny ones (boing, wah, rimshot, slidewhistle) for jokes. Music: `ambient.chords` pad, optional `ambient.groove` (bpm) for
a comedy bed. Music and effects sit on their own limited bus under the narrator (about 13 dB below speech), so they never cover it.

## B. Blender story shorts (3D), the `blender-story-shorts` skill

Lives in `.claude/skills/blender-story-shorts/` (a project skill, loaded automatically by
Claude Code in this repo). It builds a 3D animated story and renders an MP4 with Blender.

- Needs, on the machine running Claude Code: Blender 4.4+, ffmpeg, Python 3.10 to 3.12 (for
  the free local voice). It will not run inside GitHub Actions as set up here.
- Start from its `SKILL.md`. It asks for script approval before any rendering or credits.
- Cozy Trio 2D character references and the 2D migration notes are in
  `.claude/skills/blender-story-shorts/references/` (`2d-character-migration.md` and the
  `character_refs/` images). They are visual references, not rigged assets.
- Keep generated output (`out/`) out of git; `.gitignore` already covers it.

## Choosing

| Want | Use |
|---|---|
| Faceless 2D illustrated Short, rendered in the cloud, ready for the YouTube release flow | A |
| 3D animated characters, cameras and effects, rendered locally with Blender | B |

Both start the same way: a script in the style of `cutout/STORY_STYLE.md`, approved by the
owner, then narration with word timings, then shots, then render.


**Owner rule (Dec 2026):** no beat/groove background bed and no 'loser' sounds (wah, bwomp) in any video. `sound.py` ignores `ambient.groove` and mutes those effects; use only the soft chord pad under the voice.
