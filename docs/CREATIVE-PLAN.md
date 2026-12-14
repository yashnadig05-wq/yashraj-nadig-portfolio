# The Living Architecture — Creative Direction, Storyboard & Implementation Plan

> "Do not build a website that shows the world who I am. Build a world that allows people to experience it."

## 1. Research summary

| Source | Finding |
| --- | --- |
| Repository | Empty (no commits). Nothing to preserve or migrate. |
| radiant-choux-df070a.netlify.app (Yathi Vana) | **Not reachable from the build environment** (network policy blocks netlify.app). Brand identity taken from the supplied logo: ivory ground, forest green, antique gold, lotus/canopy emblem, high-contrast serif wordmark, tagline *Beyond the Ordinary*. |
| dainty-vacherin-5e4da2.netlify.app (Aeriva) | **Not reachable** (same reason). Identity taken from the supplied logo + six product renders: dark ground, leaf-green / teal ribbon "A" with DNA helix, ivory + gold bioreactor with luminous algae column and solar crown. |
| Yathi Global Exports | Supplied logo reads **"Yathi Global Industries — Rooted in nature. Built for tomorrow."** Emblem: Y-shaped sapling with roots over furrowed fields, forest green + gold. |
| Photographs | Studio portrait, formal headshot, garden portrait (cropped from a phone screenshot), three field/landscape images, a hill-top travel image, a motorcycle image and a signature. |

**Naming:** the name **Aeriva** is confirmed. The supplied logo file's wordmark is misspelled *AREVIA*, so only its emblem is used. **Still to confirm** (see `MISSING-ASSETS.md`): the exports logo says **Yathi Global Industries** while the brief says **Yathi Global Exports**. The site uses the brief's name and shows only the logo *emblem*.

## 2. Creative direction

**Concept — A world that takes your shape.** One continuous, procedurally built architectural world, laid along a single avenue that recedes into fog. Each chapter of the person is a *district* of that world. Scroll is the camera dolly; the visitor never "changes page", they travel.

**Palette** — Obsidian `#07070a`, charcoal `#121216`, graphite `#2a2a30`, ivory `#ece6d8`, champagne gold `#c9a96a` (accent only), bronze `#8a6a44`. Each district adds one environmental tint through *light*, not UI colour: dawn amber (Origins), cold daylight (Academic), green bioluminescence (Aeriva), spice red (Exports), horizon gold (Future).

**Type** — Cormorant Garamond (editorial serif, light/italic for cinematic statements), Manrope Variable (body / UI, generous tracking for labels).

**Materials & light** — Physically based materials throughout (board-formed concrete generated as a procedural texture, brushed bronze, polished obsidian, ivory stone, glass). Image-based lighting from procedural light-formers (no HDR download). ACES filmic tone mapping, exponential height-feel fog, fake volumetric light shafts (additive fresnel cones), selective bloom, vignette and film grain.

**Rules** — Gold never floods; no neon outlines; no generic tunnel; every district has a different architectural language.

## 3. Storyboard

| # | Anchor | Architecture | Camera | Light / atmosphere | DOM layer |
|---|---|---|---|---|---|
| 0 | Intro (timed, skippable) | Void → distant gateway in fog | Slow push from 60 m out | Near-black, drifting dust | Loader, "Enter with sound / silently", Skip |
| 0b | Figure | ~20k-point anonymous human figure (head bowed, hands in pockets) condenses from scattered dust | Close, low | Rim-lit gold | — |
| 0c | Construction | Figure dissolves; particles stream into the gateway, which rises block by block | Pulls back & rises | Shaft of light through gateway | Title: **YASHRAJ NADIG** / A MIND BEYOND BOUNDARIES. |
| 1 | Identity | Brutalist gateway + cantilevered slabs (monumental brutalism) | Passes through gate, turns to cantilevers | Cold side light, deep shadow | Portrait, "Not built to follow a path…" |
| 2 | Origins | Low warm-stone foundations in open furrowed fields, wind-moved crops | Ground level, slow lateral | Low amber dawn sun | Chitradurga, family, father, fields |
| 3–5 | Academic (×3) | Grand terraced staircase; each terrace carries a portal frame | Rises stair by stair | Cool daylight, crisp | Timeline: Class 10 → Class 12 → Woxsen |
| 6 | Learning | Circular plaza, four pillars wired to a bronze core by light filaments | Elevated orbit | Neutral, focused | Interactive learning diagram; tendencies; motivations |
| 7 | Interests | Sweeping banked ribbon (motorsport), glass gallery fins (design/architecture) | Tracks along the ribbon | Light streaks travel the ribbon | Editorial interests index + photos |
| 8 | Yathi Vana | Lotus-petal canopy pavilion on a reflecting pool, ring of columns | Approaches across the water | Warm interior glow | Project installation A |
| 9 | Aeriva | Glass bioreactor columns with luminous algae and rising bubbles | Close, slightly low | Green bioluminescence | Project installation B, 3 status tiers |
| 10 | Yathi Global Exports | Arc of seven specimen plinths with spice-coloured grain + gold trade arcs | Sweeps across plinths | Warm spice light | Project installation C |
| 11 | Other work | An empty plinth waiting for the next installation | Static | Dim | Add-your-project slot |
| 12 | Skills | Modular frame lattice — one cluster per capability | High overhead | Even, architectural | Capability modules ("in development") |
| 13 | Future | Unfinished megastructure — towers, scaffolds, cantilevers to the horizon, continuously assembling | Low, looking up, slow | Horizon-gold dusk | Statement + ambitions |
| 14 | Contact | Whole world seen from far above, calming | Pulls up and away | Fog thickens, dust slows | Contact form, links, signature, closing line |

## 4. Site architecture

```
src/
  content/site.ts          ← ALL copy, links, statuses, placeholders (single source of truth)
  state/store.ts           ← tiny external store (UI state) + per-frame mutable world state
  lib/                     ← quality tiering, scroll→anchor mapping, audio engine, textures
  world/
    World.tsx              ← Canvas, renderer settings, postprocessing, tier handling
    CameraRig.tsx          ← keyframed camera + environment interpolation
    keyframes.ts           ← camera / light / fog keyframe per anchor
    materials.ts           ← shared PBR materials + procedural concrete
    effects/               ← Sky, LightShaft, Dust, FigureParticles, BuildBlocks
    zones/                 ← one file per district
  ui/                      ← Loader, Header, ChapterNav, Progress, SoundToggle, Reveal helpers
  sections/                ← one semantic <section> per chapter
```

**Scroll model.** Every `[data-anchor]` element in the DOM is a camera stop. On every ScrollTrigger refresh their centre positions are measured; scroll position is mapped to a fractional *anchor index* (e.g. 7.4). The camera rig interpolates a centripetal Catmull-Rom spline through the keyframe positions and targets, plus fog, sky, sun and exposure, and critically damps toward it. Zones read the same value to drive construction ("build") progress. This keeps one source of truth and means content can be edited freely without re-timing animations.

## 5. Technical plan

- **Stack**: Vite 8, React 19, TypeScript, three r187, React Three Fiber 9, drei 10, @react-three/postprocessing, GSAP 3 (+ ScrollTrigger, SplitText), Lenis smooth scroll. Fonts self-hosted via Fontsource. No 3D model downloads: all geometry is procedural and instanced, so the first load is small.
- **Quality tiers** (`high / medium / low`) chosen from device signals and adjusted live with drei's `PerformanceMonitor`: particle counts, shadow maps, reflections, post-processing, DPR.
- **Fallbacks**: no WebGL / context loss / user "Lite mode" → static cinematic backdrops with the same content. `prefers-reduced-motion` → no intro, no smooth scroll, no camera sway, instant reveals.
- **Audio**: generated live with Web Audio (drone, air, transition swells, UI ticks). Muted by default; nothing plays until the visitor opts in.
- **Contact form**: Netlify Forms (works on Netlify with no backend code); a `mailto:` fallback activates once an email is configured.
- **Accessibility**: semantic sections and headings, skip link, keyboard-operable chapter menu, focus rings, `aria-live` for the learning diagram, readable contrast scrims behind text, canvas marked `aria-hidden`.

## 6. Asset requirements
See `MISSING-ASSETS.md`.
