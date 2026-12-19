# HIRAYA — project instructions

## Primary art direction

Use `docs/art-direction/cinematic-pixel-painting.md` as the main visual instruction for this project. Read it before changing environments, sprites, lighting, camera, or visual UI. User decisions take priority. Preserve the supplied document verbatim.

## Confirmed project decisions

- HIRAYA, Chapter 1: Sa Kabila ng Balete; Philippine mystery, fantasy and exploration.
- Original characters Lakan and Tala; preserve their established designs.
- Choose either character; control only the selected hero. The other can appear as an NPC, not an automatic follower.
- Selection uses a large full-body preview, description and portrait roster.
- NPC dialogue uses a small readable speech bubble above the speaker.
- Maps use top-down orthographic RPG perspective inspired by Eastward. Preserve straight architecture and consistent object scale; avoid horizon landscapes and warped scenery.
- Mobile landscape gameplay, fullscreen where browser APIs permit, portrait rotation prompt and safe-area-aware controls. Do not promise forced orientation on unsupported iOS browsers.
- Preserve the existing site identity and URL, saves, quests and controls.

## Web implementation of the visual guide

- This project uses HTML/CSS/Canvas, not Godot. Translate the guide's Godot suggestions into equivalent web behavior; do not migrate engines merely to follow that example.
- Prioritize authored detailed pixel environments and matching sprite sheets. Lighting effects cannot substitute for missing art or proper animation frames.
- Establish a shared pixel scale for new environment layers and sprites; use nearest-neighbor sampling (`imageSmoothingEnabled = false`, `image-rendering: pixelated`).
- Use deliberate regional palettes, restrained warm lights and deep readable shadows. Keep the title bright while mural backgrounds remain subdued.
- Keep foreground, actors and background separable for depth sorting and subtle camera parallax. Do not distort buildings, water-adjacent objects, or the entire map to simulate depth.
- Use restrained low-resolution lighting overlays; keep CSS scaling and canvas backing resolution appropriate for mobile performance.
- Avoid duplicate color conversions or stacked darkness filters. Check scene readability before adding post-processing.

## Visual verification

For substantive visual changes, capture the resulting scene and compare against the reference imagery: values first, palette second, detail third. Use supplied local references where available. Report actual verification limits rather than claiming an iPhone test without a real device test.

## Current prototype gaps

The current map is a flattened background image, not a layered tile/foreground asset set. Major props have authored polygon occlusion, with additional fixed edge foreground crops. Fine leaf segmentation and a fully separated tile environment remain pending; do not report them as complete.

## Game language

Use natural conversational Taglish for dialogue, quests, menus and device prompts. Keep established character names, place names and the chapter title. Preserve the home prompt `-Tap to Start-`.

## Character animation

Use the normalized 8-column by 12-row atlases in `dist/assets/animation`. Each character has 96 generated pose frames: idle, walk and run in down/left/right/up order. Cells are 144×160 pixels; anchor is (72,152). Preserve native source pose detail without downsampling. Do not mirror whole character art to turn. Walk plays at 12 fps, run at 16 fps, idle at 6 fps. Joystick outer drag or keyboard Shift selects run. Collision-blocked movement must idle. Preserve original source scans and audit metadata.

## Rendering resolution

Render at native device pixel ratio with a 12-megapixel backing-buffer budget. Do not restore the old 1.5 DPR cap. Preserve nearest-neighbor sampling for pixel art. The current map source remains 1672×941; do not call it native 4K.

## Rendering engine

PixiJS 8.23.0 WebGL is now the main renderer (`src/renderer.js`, bundled into `dist/renderer.js`). Existing Canvas2D rendering is the fallback when initialization fails or WebGL context is lost. Keep the gameplay clock, collision, quest state, save key and DOM controls independent of rendering. Use `npm run build` after renderer edits; bundle dependencies locally, not from a runtime CDN. Ground, characters, additive lighting and atmosphere are separate scene containers; character depth uses world Y. The map itself is still one flattened image, so building/foliage occlusion requires future asset separation.

## Mobile zoom protection

Keep `dist/mobile-viewport.js` loaded before rendering/game code. Prevent native pinch, Safari gesture zoom and rapid double-tap zoom on game surfaces while preserving joystick plus action multi-touch and button activation. Keep the fixed viewport CSS and viewport scale limits. Run `node scripts/check-viewport.cjs` for gesture logic changes; real iOS testing is still required.

## Environment ambience and chapter intro

Character Play confirms a fade to black, Chapter 1 title card, then a fade into gameplay. Guard duplicate taps and pause movement during this transition. Dialogue placement uses actual bubble dimensions, a safe viewport margin and speaker head coordinates; flip the tail for below-speaker placement. Pixi ambience uses water ripples masked away from the bridge, independent foliage sprigs, drifting leaves and wind trails. The underlying painted trees remain static until authored canopy layers are available. Never warp the full map to simulate wind.

## Map contours and navigation

Use `dist/navigation.js` for the map object registry, visual polygon crops, separate solid foot polygons, reachable approach points, navigable zones and A* routing. Pixel source map is unchanged. Pixi recomposes object pixels through polygon masks and sorts with actors by foot depth; exported transparent contour crops and collision scan are in `docs/map`. These are authored polygon contours of major props, not perfect segmentation of every leaf or stone. Map taps use the current camera transform, select light outlines, and route to reachable approach points; auto-interact on arrival. Manual joystick/keyboard input cancels the route. Keep taps on UI controls out of navigation. Keep backend-compatible sprite silhouettes instead of filter-only NPC outlines.

## Player status HUD

Top-left uses a compact avatar/name/level panel with separate HP and MP meters. Crop avatars from their matching atlas; never swap Lakan and Tala. Player values are `hp/maxHp` and `mp/maxMp`; update with `updateStatus()`. Saves store HP/MP using the existing save key; older saves default to full values. This demo does not yet have combat damage or mana consumption, so do not simulate arbitrary depletion.

## LOKI studio splash

User replaced the previous video intro with the original Marinie City LOKI canvas ident. Preserve its source logo, white-paper relief, cyan/purple ink reveal, original 4.9-second timeline and sound cues. `dist/studio-splash.js` contains the adapted source; `dist/assets/marinie-loki.webp` is the original logo. Start automatically after logo loads; never await blocked autoplay audio. Keep Skip, landscape guard and transition to HIRAYA title. Do not include Marinie City's separate ocean/title ident.

## Title menu flow

Keep only `-Tap to Start-` on the initial title. Tapping reveals Play, Continue, Settings, About, Exit in that order. Play opens character selection; Continue stays visible but disabled without a valid save. Settings includes sound and fullscreen; About contains game credits. Exit stops sound, leaves fullscreen when supported and presents a closing screen; browsers cannot reliably close a user-opened tab. Returning from gameplay opens the main menu.

The title menu is horizontally centered below the logo, using restrained jade/brass frames, diamond details, staggered reveal and subtle shimmer. The flattened title mural pans horizontally without warping; mist and near-shadow layers move at separate speeds. Honor reduced-motion and pause hidden home animations.

## Light and depth

Keep localized warm portal/lantern bloom, cool depth shadows and slow moon rays over the gold title artwork. Do not darken the entire picture or distort its shapes. Gameplay adds ground contact shadows, lantern-directed actor silhouette shadows and shallow light pools. These are stylized projections, not physically accurate dynamic occlusion. Avoid fullscreen blur filters; reduced-motion disables menu light animation.

## Main map HD-2D pass

Keep `src/hd2d.js` as the authored practical-light rig and bounded atmosphere helpers. Source village pixels, navigation and save schema are unchanged. Fixed edge crops stay at exact map coordinates; only fog, smoke, dust, foliage sprigs and creek glints animate. Camera translation snaps to physical pixels. Ground and actors receive no depth-of-field blur. Eighteen practical lights share one radial texture; smoke uses eight pooled sprites. Light-directed shadows blend smoothly with a minimum directional bias. Hidden gameplay skips GPU rendering. `#app[data-hd2d]` holds rolling browser frame intervals, not a real-device performance guarantee.

## Bedroom artwork

The user rejected the procedural rectangle room. Use `dist/assets/bedroom/room-painting.png`, an original detailed cinematic pixel painting, with the matching transparent furniture/door contour crops and `contours.json`. Never restore code-drawn furniture as the final art. The room uses a painted backdrop plus exact transparent contour overlays sorted by object foot Y; it is not a fully separated clean-floor tileset. Keep collision footprints aligned to this artwork, room spawn (400,362), center path and door accessible. No whole-room distortion or stacked darkness filters. Preserve original atlas character identity and native DPR with the render budget.

## Bedroom visual standard

Keep the original painted room and exact contour crops. Additive window light stays localized around the desk and floor; pooled dust appears only near that light and respects reduced motion. Furniture taps select the alpha contour and route to a collision-free reachable point within interaction range. Manual movement clears selection and routing. Maintain `approach` coverage for all eight furniture items in `scripts/check-bedroom.cjs`. The painting remains a flattened backdrop with contour overlays; fully separated floor assets are still pending.

## Bedroom proportions and inspection UI

Bedroom heroes use a 112×124.44 display cell with the original atlas foot anchor (72,152), shared by Lakan and Tala. Keep the world collision footprint independent of sprite height. Furniture inspection uses `#roomInspect` and `dist/bedroom-ui.css`, with matching hero portrait, object title, persistent text and an explicit close button. Pause room movement and tap routing while inspecting. E, Space, Escape and the close button dismiss the card; focus stays within the card and returns to Interact. Hide it on menu, room exit and character changes.

## Dapithapon dusk district

`dist/dusk.js` adds an original playable district and uses the existing hero atlas, 112px display cell, controls, inspection card and save keys. Bedroom exits now lead to this district. The eastern gate returns to the original village. The boarding-house door enters the existing bedroom. Store and repair doors currently offer threshold inspection dialogue, with no playable shop interior. Preserve that distinction in completion reports.

`dist/assets/dusk/district.json` and its generated `dist/dusk-data.js` hold map placements, asset origins, independent walkable polygons, solid ground footprints, door triggers, spawn and a bidirectional stair link. `dist/dusk-navigation.js` is shared by manual foot collision and tap routes. Keep the 12px collider separate from sprite height. Canopy and awning are separate PNGs, passable around their footprints, and fade when overlapping the hero. Building roofs have complementary transparent base/roof cuts. Ground details own contact shadows. Atmosphere PNGs are editable and loaded separately.

Debug/F3 shows geometry and route controls. `dist/dusk-playtest.html` embeds the actual game at 844×390 or 932×430 for responsive QA. This does not emulate Safari or real-device performance. Run `node scripts/check-dusk.cjs` after geometry or save routing edits. See `docs/dusk/README.md` for asset rebuild order and actual playtests.

## Standing animation direction for HIRAYA

Apply these defaults automatically to relevant future prompts unless Loki requests otherwise. The reference is the user-supplied Eastward gameplay video AoJ5ba_oUCQ. Only selected sequences have been studied. Use the principles with original HIRAYA art and preserve Lakan and Tala's silhouettes, outfits, props and story roles.

- For locomotion, sync steps to actual travel, hold foot contact, preserve stride through turns, and idle when blocked. Add subtle weight shifts and delayed hair, cloth or prop movement. The 8-column source atlas above is preserved. Runtime uses 24 rows from scripts/hero-poses.cjs, with 16 walk/run phases per direction and 8 stationary Kislap poses per direction. Check all four directions for both heroes.
- For skills, stage a readable anticipation, release, impact and recovery. Separate poses, light, trails, particles and sound. Keep controls responsive. At 11:42 the 30 fps recording shows quick alternating hit colors and lingering fragments. At 12:26 the projectile and target reaction occur in sequence. Treat these as timing references, not engine frame counts. Use restrained local feedback and respect reduced motion. Kislap is an exploration skill.
- For scenery, coordinate wind, foliage, smoke, fog, reflections and practical lights. Anchor sources to world coordinates. Keep buildings and solid props straight and stable. Maintain foot-depth sorting, sharp paths and subtle camera tracking.
- Target 60 fps on mobile landscape with bounded effects. Preserve controls, collisions, story and saves. Run npm run check and node scripts/check-motion.cjs after animation changes. Inspect key poses and actual playback against available reference clips. Report automated tests, visual comparison and physical iPhone testing separately. Do not imply parity from frame counts.

## Art direction from the gameplay study

For HIRAYA environment, sprite and lighting work, apply these observations alongside the primary art guide. Reference AoJ5ba_oUCQ was sampled once per minute with four closer studies. These are visual interpretations of compressed footage, not extracted assets or engine specifications.

- 00:15 interior. A bright window and a patch of sunlight identify one room. An adjacent workspace stays cool and dim. In the bedroom, reserve the brightest value for capiz light on a small section of floor. Keep clutter near walls, leave the route from bed to door readable.
- 02:15 station. Elevated view shows front walls and horizontal ground planes. Group weathered signage, cables and small props around entrances. Leave wider, calmer pavement around actors. In Dapithapon give the boarding house, sari-sari shop and repair shop distinct silhouettes. Separate stair treads, landing, railings and front edge.
- 03:15 crossing. Dark clustered foliage frames a pale route. Dapple highlights irregularly on sun-facing leaf clusters. Paint the balete in overlapping crown masses with cool shadow pockets, a separate trunk and a few bright tips. Keep a clear gap around the player and dialogue.
- 13:15 flooded area. Cool blue water and muted submerged shapes contrast with ochre walkable edges. Use this value separation for wet streets. Place small amber reflections below their sources and keep other road texture quiet.
- First check at phone size in grayscale. Find the hero, next exit and walkable path without labels. Then check color hierarchy and pixel detail. Avoid uniform bright outlines, equally lit windows and noise across every tile. Preserve original Filipino architecture, props, characters and map geometry.

## Objects and NPCs

Apply these principles to relevant HIRAYA work. Selected moments in AoJ5ba_oUCQ show staging, not internal pathfinding, collision or AI rules.

- 00:40–00:46. In the shop, containers and stock frame a counter. A brief change in the shopkeeper's pose punctuates dialogue. Give each workplace a recognizable activity and a few related objects. At Tindang Luz, group jars, a ledger and small change near the vendor. Leave an open customer position. Use a task-specific idle, a turn or pause on approach, a short gesture on a key line, then resume the task.
- 01:52–02:20. A foreground barrier partly hides passing characters. The group gathers around a speaker by a fence. A dialogue bubble shifts below the group when the speaker changes. Use separate artwork, ground footprint, interaction point and foreground occlusion for large props. Check routes around both sides. Reserve distinct standing spots, face the speaker and keep the exit clear.
- 03:06–03:23. Hair shapes, clothing colors and spacing distinguish small figures at the crossing. Use distinct silhouettes, posture, accent colors and signature props for original Filipino NPCs. Keep bubbles attached to the current speaker, flip near screen edges and avoid covering faces or controls.
- Test both joystick and tap approach, cancel, resume idle, re-entry and foreground overlap. Do not imply every decorative prop is interactive. Preserve current threshold-only shop interactions unless interiors are requested. These are design directions, not implemented NPC features.
