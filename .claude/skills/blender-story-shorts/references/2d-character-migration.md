# 2D Character Migration Brief — Cozy Trio

This folder contains the approved visual references for converting the character presentation in a Blender Story Shorts project from 3D humanoid models to 2D characters.

## Reference files

- `character_refs/cozy_trio_2d_full_body.png` — approved full-body appearance reference for the trio.
- `character_refs/cozy_trio_turnaround.png` — multi-view reference sheet for front/back/profile and head-angle consistency.

## Character identity and design locks

Keep these designs consistent in every shot and view:

1. **Blue character (left in the group reference):** black knit beanie with pom-pom, dark brown hair, bright blue hoodie, black trousers, white sneakers.
2. **Purple character (middle):** brown hair in a high messy bun with a purple hair tie, purple hoodie, black trousers, white sneakers.
3. **Gray character (right):** tousled black hair, charcoal-gray hoodie, black trousers, white sneakers.

All three have a cute, simple 2D chibi/cartoon look, pale faces, large black oval eyes, small curved smiles, and hands resting in the hoodie pockets in the neutral pose. Preserve the hoodie colors, hair silhouettes, accessories, trousers, and white sneakers. Do not add hats or accessories to the other two characters.

## Required migration behavior

The supplied archive is a reusable Blender automation toolkit, not a finished story scene. The example story references character files such as `leo.glb`, `mia.glb`, and `tyler.glb`, but those models and the actual user's story project are not included in this archive. Therefore, do not claim that an existing finished 3D scene has already been converted.

When the actual story project and shot script are available, convert only the character rendering/animation layer to 2D and preserve the existing story content, shot timing, camera transforms, backgrounds, props, captions, audio, render settings, and output format unless a change is strictly required for 2D compositing.

Preferred implementation for a Blender-driven 2D look:

- Use layered 2D character artwork / cutout rigs or view-specific sprites with transparent backgrounds, not a flat white-background reference image as the in-scene asset.
- Separate head, torso, upper/lower arms, hands, upper/lower legs, and shoes when cutout animation is required. Keep pivot points aligned and avoid visible gaps at joints.
- Use the turnaround sheet as a design guide, not as a single sprite sheet to crop blindly. Create clean transparent character assets for the required poses/views.
- Keep character names and existing animation/action interfaces stable where possible so existing shot scripts need minimal changes.
- For camera-facing sprites, preserve correct apparent scale and ground contact; for side/back views, switch to matching artwork rather than mirroring text or asymmetric details.
- Match existing animation timing and trajectories. If the original animation uses a humanoid rig, translate its action curves into 2D cutout/sprite motion rather than changing the story beats.
- Keep the original 3D path available as a fallback until the 2D render is validated.

## Missing inputs required for the actual conversion

Provide the real story project folder (including its `.blend` file or story script, character models/assets, and any referenced media). The example `examples/one_spell/story.py` is only a sample and is not the user's finished project. Once those files are available, inspect the actual character loading and animation calls before editing them.
