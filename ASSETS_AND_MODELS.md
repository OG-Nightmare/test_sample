# Assets and rendering

The six showcase motorcycles are representative AI-generated concept artwork, not photographs or condition evidence for stock. Source atlas: `public/showcase/motorcycles.png`; generation notes: `public/showcase/manifest.json`. Original decorative image: `public/hero.png`. Generated derivatives: `public/optimized/`. The source files remain available but are no longer requested by the page.

Run `npm run optimize:assets` after replacing source artwork. It creates transparent 320/512 WebP cutouts and 320/640/960/1536 decorative derivatives. The original atlas was 2,581,507 bytes; individual optimized cutouts are 29,844–70,916 bytes. Inventory uploads use a separate validated server pipeline, not this concept-art pipeline.

Fonts retain Barlow Condensed, Manrope and IBM Plex Mono, self-hosted from Fontsource with Latin subsets. WOFF2 is preferred; WOFF remains a compatibility fallback. Preserve the font license files supplied in the installed packages. Lucide provides vector interface icons. No engine audio, external stock-video or third-party motorcycle models are included.

Commercial publication still requires an owner review of generated artwork, trademark presentation, actual inventory-photo ownership and font/package license notices. This repository does not claim that a commercial rights audit has been completed.

## Optional licensed 3D models

The approved working stage is CSS/GSAP with six layered cutouts, a rotating platform pattern, reflections, lighting and a coordinated SVG tachometer. No original motorcycle GLB/glTF files were supplied, so no polygon/texture compression savings can be claimed.

`src/model-manifest.json` is intentionally empty. To enable genuine 3D for an approved model, add a mapping such as `"z900": "/models/z900.glb"` after placing a properly licensed, optimized GLB in `public/models/`. Test its camera/framing and orientation against the cutout. The other five exhibition models keep their existing fallback. Do not label this configuration complete until real assets have been checked.

`MotorcycleScene.tsx` is a deferred module. It uses one shared renderer, normalizes model bounds, retains active/next assets, supports Meshopt-compressed GLB, caps pixel ratio, uses simple shared scene lights without dynamic shadows/post-processing, draws on change, and disposes geometries/materials/textures on eviction/unmount. Failed loads or context loss retain the cutout. The module is not downloaded when the manifest is empty or quality is Lite.

Prepare assets offline: remove hidden geometry and unused tracks/materials, inspect polygon/draw-call counts, bake suitable lighting/occlusion and reduce textures with visual comparison. Prefer a 1–3 MB active model. Meshopt is configured. Draco and KTX2 decoders are not bundled because no corresponding assets exist; configure and self-host matching decoders before using those formats. Do not point the model loader at unsupported compressed files and claim optimization is complete.

Auto quality considers GPU availability, memory/concurrency, device-pixel ratio, network/Data Saver, reduced motion and observed frame timing. Manual choices persist. Sustained slow rendering reduces quality with a cooldown. Lite retains all six bikes, switching, typography, tachometer and navigation. Device emulation is not a substitute for a real Android GPU test.
