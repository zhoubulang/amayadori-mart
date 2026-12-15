# 雨宿りマート — 雨夜の街角 / AMAYADORI MART — Rainy Night Corner

A hand-built, cel-shaded (三渲二) rainy-night Japanese convenience-store street-corner diorama.
Three.js + procedural geometry + procedural canvas illustration. No external assets, no downloaded models/textures, no UI overlay.

Project root (all work happens here): C:\Users\52822\Desktop\建模\deepseek v4.1 flash1214

## 1. Mood & art direction

- **Feeling**: quiet, healing, a little lonely, but warm — a frozen frame from a Japanese slice-of-life anime. A collectible miniature on a dark studio backdrop, NOT a game level.
- **Time**: late rainy night. Deep indigo/teal night, warm amber store interior, neon-teal + coral brand accents, cool lamp pools on wet asphalt.
- **Render**: toon-shaded solids (4-step gradient), dark indigo ink outlines (inverted hull), HDR emissive signs + gentle bloom, wet planar-reflective road, soft vignette + film grain, light rain haze.
- **Density**: every square of the base should reward a closer look: bottles in coolers, bento/onigiri, magazines, a sleeping cat, posters, utility wires, drain grates, puddle ripples, eave drips, wet leaves.
- **No humans.** A small sleeping cat is welcome (not a person). No UI, no labels/buttons/overlays; only the canvas (and a very brief black fade-in is OK).
- **Brand**: **あまやどり / AMAYADORI MART** — "shelter from the rain". Tagline: 「雨の日も、あったか。」 Mark: a cream umbrella with a coral raindrop inside a round badge. Colors: deep teal #166a6b, teal #2aa7a0, cream #fff4dc, coral #ff8a63, amber #ffc46b, ink #171526.
- **Store**: front faces +Z, right side faces +X. See §3 for exact coordinates.

## 2. Hard constraints

- Only work inside the project root above. Do NOT touch `mimo DSH`, `mimo`, or any other folder. Do not copy from those projects — everything here is built from scratch.
- No runtime network requests. No external images/fonts/models/HDRIs. Use system fonts (Yu Gothic, Meiryo, MS Gothic, Segoe UI, Georgia, Consolas). All textures are generated with Canvas2D or shaders inside the bundle.
- Three.js r169 is bundled locally via npm. Only allowed addons: OrbitControls / EffectComposer family in three/addons. (Wet-road reflection is custom in src/core/wetground.js.)
- **No UI elements**: no buttons, HUD, title card, tooltip, loading text, watermark. The only interaction is OrbitControls (drag rotate, wheel/pinch zoom, right-drag pan).
- **Do not edit files outside your assigned write scope.** Root owns src/main.js, src/core/**, src/world/base.js, src/graphics/brand.js, src/shell.html, tools/**, package.json, index.html, README.md, DESIGN.md. If you need a change there, message the lead.
- Keep build green: `npm run build` must succeed after your edits, and `node tools/qa.mjs --build --out qa/<yourname>.png` must load without console errors.
- Geometry/material discipline: reuse materials where possible, merge or instance repeated tiny products, no outlines on tiny items or transparent surfaces, keep total scene under ~1800 draw calls at 1600×1000. Target 60 fps on a normal GPU.
- Every coordinate is in **world space, metres**. Y is up. Ground at content area: road ~0.04, sidewalk ~0.16, store floor 0.30.

## 3. Layout & anchors (authoritative)

Content square: x,z ∈ [-11.5, 11.5]. Plinth/rim outside that (root builds).

**Ground levels**
- road surface y = 0.035 (root wet shader)
- near sidewalk / forecourt y = 0.16; parking asphalt overlay y = 0.166
- far-side sidewalk strips y = 0.16: front strip z ∈ [10.9, 11.5], right strip x ∈ [10.9, 11.5]
- curb top y ≈ 0.19; curb line on near block follows z=6 (x ≤ 3.8), corner arc centered (3.8, 3.8) radius 2.2, x=6 (z ≤ 3.8). Road is z ∈ [6, 10.9] and x ∈ [6, 10.9] plus corner.
- Crosswalk front: x ∈ [-0.2, 2.8], z ∈ [6.25, 10.65] (stripes repeated along z).
- Crosswalk right: z ∈ [1.0, 3.6], x ∈ [6.25, 10.65] (stripes repeated along x).
- Parking bays: x ∈ [-8.9, -2.9] (two 3.0 m bays split at x = -5.9), z ∈ [2.2, 5.9]; bay lines/numbers painted by root. Car in LEFT bay; RIGHT bay stays empty (puddle hero).
- Driveway dropped curb: x ∈ [-8.9, -2.9] at z ≈ 6.

**Store (exterior footprint)**
- x ∈ [-7.6, 2.6], z ∈ [-6.6, 0.8]; wall thickness 0.22; interior clear x ∈ [-7.38, 2.38], z ∈ [-6.38, 0.58].
- floor y = 0.30; interior ceiling y ≈ 3.02; glass y ∈ [0.58, 2.58] at z = 0.735; door opening x ∈ [0.62, 2.12], y ∈ [0.30, 2.50].
- canopy: y ≈ 2.66, z from 0.80 to 2.28, x from -7.9 to 2.9; underside warm strip lights; drip edge at z ≈ 2.28.
- fascia sign band: y ∈ [2.72, 3.62], x ∈ [-7.85, 2.85], front face z ≈ 0.98 (emissive, brand.makeFasciaTexture()).
- roof deck ~3.55, parapet top ~3.86, rooftop equipment up to ~5.2.
- exterior service/back door on back wall z=-6.6 around x ∈ [-6.2, -5.3] + small hood lamp.
- blade sign: projects at front-right corner: plane around x ≈ 3.02, z ∈ [0.86, 1.38], y ∈ [2.85, 5.25], double-sided; must read from front-right.
- front glass fixed panes (layout.GLASS): z=0.735, y 0.58–2.58: [-7.30,-5.48], [-5.48,-3.66], [-3.66,-1.84], [-1.84,-0.02], [-0.02,0.52], [2.14,2.34]. Door x 0.62–2.12 (two sliding panels, 0.75 wide each); fixed frame posts 0.52–0.62 and 2.12–2.14.
- Glass must stay airy: interior clearly readable through it.

**Anchor positions (x, z; all on sidewalk y=0.16 unless noted)**
- Utility pole A (main, corner): (5.70, 4.35), height ~8.8; transformer + crossarms + wires + stop sign + street name plate; cool streetlight arm over intersection.
- Utility pole B (left edge): (-10.65, 5.38), height ~8.5; wires A↔B across the storefront.
- Utility pole C (back right): (4.95, -10.35), height ~8.0; wires A↔C along right road.
- Standalone warm streetlamp: (-10.55, 2.95), height ~4.8, arm reaching toward +X over the parking/road, warm amber lantern.
- Traffic signal: far-right sidewalk near (11.16, -4.1), arm reaching over the right road, head faces roughly (-0.55, 0, -0.83) toward the camera/store; cycles green/yellow/red; subtle glow.
- Guardrail: white/cream pipe rail following the near corner arc around radius ~1.7 from (3.8,3.8) + short straight near crosswalk; keep crosswalk landings (front x -0.2..2.8 at z=6; right z 1.0..3.6 at x=6) and driveway clear.
- Post box (red 〒): around (5.35, 0.45), facing +X/+Z.
- Vending machines: against store right wall, centers (3.24, -0.85) and (3.24, 0.50), facing +X; footprint x ∈ [2.64, 3.64], each ~1.25 wide (z), 1.95 tall. Machine B reaches z≈1.13 (front corner).
- Recycling station (3 bins): center (3.27, 1.78), facing +Z; x ∈ [2.65, 3.9], z ∈ [1.52, 2.04].
- Cat corner: small crate/cushion at ~(4.35, 1.82), sleeping cat; keep visible.
- Bicycle: around (-1.65, 1.72), yaw ~0.18 rad, leaning on kickstand; mamachari with basket.
- Umbrella stand: ~(0.22, 1.28), left of the door.
- Doormat: x ∈ [0.68, 2.06], z ∈ [0.84, 1.92].
- Notice board: (-10.42, 3.95), yaw ≈ +0.42 rad (faces front-right), width ~1.8, roof + small warm lamp; posters.
- Kei van: left bay center ≈ (-7.4, 4.0), nose toward store (-Z), length ~3.35, width ~1.52, height ~1.72; cream/teal; rear faces camera.
- Wheel stops: z ≈ 2.62 at x = -7.4 and -4.4.
- AC outdoor units: alley on store left wall around (-8.05, -3.35) and (-8.05, -4.55), facing +X; plus one behind store. Pipes/meter boxes there.
- Low boundary wall + ivy/planters: left edge x ≈ -11.38 from z=-11.4 to z≈-0.1; back edge z ≈ -11.38 from x=-11.4 to x≈5.7 (leave visual interest/gaps); h≈1.35-1.7. Owned by street props.
- Back lot (z < -6.6): crates, cardboard, AC, gas meter, drainpipe, small puddle, stacked delivery cages; keep clear of store back door at x -6.2..-5.3.
- Right sidewalk clear corridor: x ∈ [3.9, 5.1] for walking/orbit visibility.

**Camera (final spec, supersedes earlier tuning)**: PerspectiveCamera fov 33, near 0.1, far 160. Initial position (20.7, 18.4, 31.0) → controls.target (-1.0, 0.25, -0.4): right-front high 3/4 view, base centered, target slightly left and near the ground. OrbitControls: enableDamping true, dampingFactor 0.055, enablePan false, minDistance 8, maxDistance 52, minPolarAngle 0.22, maxPolarAngle Math.PI * 0.47, rotateSpeed 0.65, zoomSpeed 0.75, autoRotate true, autoRotateSpeed 0.22. Left-drag/single-finger rotates with inertia; wheel/pinch zooms within 8–52; right-drag/two-finger pan disabled; auto-rotate stops immediately on pointerdown, isDragging blocks resume, and it resumes after 7.5 s idle (wheel also resets the idle timer); touch page scroll disabled. Resize updates camera.aspect, projectionMatrix, renderer/composer/reflection sizes; narrower desktop aspects auto-zoom-out within 8–52 while keeping target fixed; no stretching. Showcase presets remain available only through the hidden debug API window.__app.setView()/setCamera().

## 4. Module API & ownership

Every builder receives no required args, imports from ../core/*, adds its objects to a returned THREE.Group, and returns:

    export function buildStore() { const group = new THREE.Group(); ...; return { group, update(t, dt) { ... } }; }

- Root (src/main.js) imports each builder, adds group to the scene, registers update(t, dt), and controls lighting/post/reflection. **Do not edit main.js.**
- Every module imports THREE itself (`import * as THREE from "three"`).
- Shared helpers: src/core/layout.js (WORLD, STORE, GLASS, ANCHORS), src/core/palette.js (PAL, FONT, css), src/core/materials.js (toon, glow, basic, withOutline, outlineAll, makeCanvasTexture, makeGlowSprite, blobShadow, roundRect, ...), src/graphics/brand.js (BRAND, drawUmbrellaMark, makeFasciaTexture, makeBladeTexture, makePlaqueTexture).
- Textures: bring your own Canvas2D drawings in your module/subfolder. Use makeCanvasTexture(w,h,drawFn,{flipY}); for readable signs use high resolution (e.g. 1024–2048 wide) and bold Japanese text. System fonts available: Yu Gothic (Bold), Meiryo, MS Gothic, Segoe UI, Georgia, Consolas. Use FONT from palette.
- File ownership:
  - **store**: src/world/store.js (+ src/world/store/**) — building shell, facade, glass, auto doors, canopy, fascia sign, blade sign, doormat, roof & rooftop equipment, facade decals, back door exterior, sign flicker & door animation.
  - **interior**: src/world/interior.js (+ src/world/interior/**) — floor, wall lining, ceiling, coolers, shelves, products, bento/onigiri, counter, register, coffee, oden, hot snacks, freezer, magazine rack, posters, lightboxes, floor guides, staff door/lockers, interior lights.
  - **street**: src/world/props/street.js (+ src/world/props/street/**) — poles, transformers, wires, standalone streetlamp, road signs, traffic signal, guardrail, post box, boundary walls, alley/back AC units & meters, drainpipes/gas details.
  - **lot**: src/world/props/lot.js (+ src/world/props/lot/**) — vending machines, recycling station, bicycle, umbrella stand, notice board, kei van, cat, crates/cardboard/plants, cones, wheel stops, small lot props.
  - **fx**: src/world/fx.js (+ src/world/fx/**) — rain streaks, eave drips + impact ripples, glass rain droplets/trails overlay, splash details, steam from oden/coffee, drifting wet leaves, subtle light mist. Group is excluded from road reflection.
  - **qa**: tools/qa*.mjs, qa/** — harness, screenshots, reviews, no src edits.
  - **lead**: everything else + final integration/polish.
- If you need a helper in core, ask the lead; do not edit core files. If you must add a private helper, put it in your own module/subfolder.
- **Coordination**: stay in your own files. Send concise progress/finish messages to lead. If you change a public anchor or need to deviate from layout, tell lead immediately. If your module depends on another visual, do not block on it; build to the coordinates.

## 5. Style rules (visual consistency)

- **Toon**: toon(color, opts) = MeshToonMaterial with shared 4-step gradient. Most solid props/walls use it. Set emissive / emissiveIntensity sparingly. Unlit luminous surfaces use glow(color, intensity) (HDR > 1 feeds bloom) or basic.
- **Ink outlines**: use withOutline(mesh, thicknessFactor) for hero solids, or outlineAll(group, thicknessFactor) at the end for toon meshes. Default base thickness is tuned for 1600×1000. Do NOT outline: transparent glass, tiny products (<0.15 m), flat decals/posters, emissive light panels, very thin wires. Skip via mesh.userData.noOutline = true before outlineAll. Prefer thickness 0.7–1.2 for normal props, 1.3–1.6 for store/car/hero silhouettes, 0.55–0.7 for small props.
- **Materials are clean**: avoid noisy photo-realism. Palette-color blocking + crisp Canvas2D signage/illustration + a few subtle gradients, highlights, wet sheen. Use dark indigo, not pure black. Use warm cream lighting inside, cool blue/teal outside.
- **Wet look**: ground reflection is handled by root. Props can add small wet sheen planes/highlight strips, and emissive lamps should be paired with makeGlowSprite (subtle: opacity 0.25–0.6, additive, depthWrite false) so they bloom and reflect. Emissive colors should be > 1.0 only on true light sources/signs.
- **Night value structure**: exterior albedo should be mid-to-dark cool tones so the warm store pops. Do not make the sidewalk pure black; it should read as wet blue-grey. Keep facade cream read as warm ivory, not blown-out white. Interior must read bright & warm with distinct product colors.
- **Text legibility**: signage/posters use real Japanese/English copy (no lorem ipsum), drawn at high res with proper tracking, centered/optically aligned. Keep small text minimal. Japanese corner, not Chinese.
- **Grounding**: add blobShadow under cars/props/stands where helpful; root also adds contacts on base. Everything rests on its surface (no floating).
- **Scale sanity**: store wall 3.5 m + parapet; door 2.15 m; counter 0.95 m; vending 1.9 m; pole 8–9 m; bicycle wheel 0.33 m radius; cat ~0.38 m long. Interior shelves 1.35–1.5 m, coolers 2.2 m.

## 6. Animation & time

- Each module update(t, dt) is called every frame with seconds since load. Use deterministic timing (t-based, not random per frame) so screenshots are stable; seed any randomness with fixed seeds.
- Root handles: reflection, camera, bloom, post FX. Modules handle: auto-door cycle, sign flicker, traffic light cycle, vending shimmer, cat breathing, etc. FX handles rain/drips/ripples/glass/steam.
- Make motion subtle & loopable; no jittery or rapid motion. Rain continuous and readable; door opens roughly every 10–14 s; traffic signal ~8 s green / 2.5 s amber / 8 s red; sign flicker brief and rare; puddle ripples continuous.

## 7. Build, screenshot & QA

- Build standalone page: `npm run build` → index.html (inlined JS + CSS, works from file://, no network).
- Screenshot: `node tools/qa.mjs --build --out qa/name.png --view front --time 3500`.
  - Views: front (hero), right, left, back, top, corner, interior (tight on glass), alley, lot.
  - `--eval "window.__app.setView('top')"` for custom; window.__app exposes camera, controls, scene, renderer, setView(name|{pos,target}), info(), pause(), resume(), ready.
- QA harness is Chromium/Edge headless with software WebGL; first frame may take a few seconds. It prints console/page errors and fails on them with --strict-errors.
- Check renderer info / draw calls: `node tools/qa.mjs --build --out qa/info.png --eval "console.log(JSON.stringify(window.__app.info()))"`.
- Keep temp screenshots inside qa/ or scratch/; keep index.html build output regenerated at the end.

## 8. Definition of done (scene-level)

1. Hero view (1600×1000) reads instantly as a compact, gorgeous cel-shaded Japanese rainy-night konbini corner; store dominates center; warm interior clearly visible through big glass with rich shelves/products/counter/oden/coffee.
2. All requested elements present and legible: fascia sign, glass, auto door, canopy, doormat, vending machine(s), bicycle, umbrella stand, trash bins, streetlamp, utility pole(s)+wires, road signs, guardrail, parking bays, gutter/drain, wet road+puddles, reflective crosswalk, alley entrance, AC units, notice board; interior shelves, drink coolers, bento/onigiri, counter, coffee, magazines, posters, lightboxes, freezer, oden, floor guides, lockers/backroom door.
3. 360° orbit and closeups hold up; base is a finished square plinth with rim + plaque; no floating/clipping/z-fighting/missing surfaces.
4. Rain, eave drips, puddle ripples, sign flicker, auto door, glass rain, traffic light changes all visibly but subtly alive.
5. No UI, no humans, no console errors, no external requests, smooth interaction, responsive resize, standalone index.html.