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

### Cozy Trio sprite shots (2D, landscape only)

The Cozy Trio (blue beanie, purple bun, gray hair) are flat sprites, not a rig. They are cut
from the turnaround sheet by `cutout/tools/cut_cozy.py` into `cutout/art/cozy/` (21 PNGs named
`<blue|purple|gray>_<front|back|sideR|sideL|threeQ|lookUp|headDown>.png`, plus `manifest.json`).
`cutout/engine/shots-cozy.js` draws them: `sprite(c, who, view, x, y, opts)` and the shots
`czStop`, `czTurn`, `czLookUp`, `czHeadDown`, `czWalk`. `story/cozytest.json` is a worked
example. Movement is view-swapping, bobbing, hopping and a hop-and-rock walk; there are no
moving limbs or expression changes. Shot positions assume the 1920x1080 floor line (930), so
use `"format": "wide"`. Keep the three designs exactly as in `.claude/skills/blender-story-shorts/
references/character_refs/`. Known flaws: sprites are about 400 px tall and drawn at 1.55x, so
they are slightly soft; purple's hair edge has a few light flecks. Cleaner source art fixes both.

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
