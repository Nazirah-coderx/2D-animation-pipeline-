# AFTERLIGHT — Cinematic Cutout Studio

A standalone cinematic 2D cutout animation proof, isolated under `/cutout/`. The repository's original root animation study and the separate hybrid 3D/2D `stickman-studio` are not modified.

## Art direction

**Cinematic illustrated realism**: mature character proportions, layered field clothing, charcoal and muted earth palette, atmospheric dusk, monumental old-city architecture, fine grain, deep silhouettes and continuous parallax camera motion. The intended feel is an illustrated historical-storytelling film, not a children's cartoon.

## Open the demo

After GitHub Pages deploys the repository root:

`https://raman-oz9.github.io/2d-animation-engine/cutout/`

## Implemented in this proof

- Hierarchical cutout character rig with head, torso, arms, forearms, hands, thighs, shins and feet.
- Layered adult traveller design with coat, scarf, harness, boots and facial detailing.
- Procedural walk cycle, idle/hold and raised-arm signal.
- Original dusk mountain artwork and ancient fortified settlement scene.
- Depth layers for distant ridges, middle landscape, city, road, subject and foreground.
- Continuous tracking, establishing and slow push-in camera modes.
- Restrained grain, atmospheric haze, vignette and cinematic colour grade.
- Responsive PixiJS renderer and touch-friendly controls.

## Free stack

- PixiJS 8, MIT-licensed and loaded from jsDelivr.
- Custom JavaScript cutout rig and procedural animation.
- Original SVG environment art stored in this repository.
- GitHub Pages hosting and GitHub Actions browser proof; usage remains subject to GitHub's free-tier limits.

## Current limits

This is a visual-direction and technical proof, not a complete production editor. It has one front-facing character and one authored scene. It does not yet include an asset-import UI, timeline editor, inverse kinematics editor, lip-sync, multi-character blocking, 360-degree character turns, or script-to-shot generation. Parallax is a 2.5D illusion, not a true 3D camera.

## Verification

The Actions workflow runs the scene in headless Chromium, checks PixiJS canvas initialization, tests the signal control, checks for browser errors, and uploads screenshots. Review the run and artifact before merging.
