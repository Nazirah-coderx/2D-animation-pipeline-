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

The older flat-sprite shots (`czStop`, `czWalk`, ... in `shots-cozy.js`, art in `cutout/art/cozy/`,
`story/cozytest.json`, `story/likinggap.json`) are superseded by the doodle cast and kept only for
reference.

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
