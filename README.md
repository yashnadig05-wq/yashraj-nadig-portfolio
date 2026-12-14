# Yashraj Nadig — The Living Architecture

A cinematic, scroll-driven 3D portfolio. One continuous procedural world, built
from the person it describes, that you travel through as you scroll.

> Creative direction, storyboard and architecture: [`docs/CREATIVE-PLAN.md`](docs/CREATIVE-PLAN.md)
> Content still needed from you: [`docs/MISSING-ASSETS.md`](docs/MISSING-ASSETS.md)

## Run it locally

Requirements: **Node.js 20+** (22 recommended) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build and local preview:

```bash
npm run build      # type-checks, then builds to dist/
npm run preview    # http://localhost:4173
```

Useful URL flags (any environment):

| Flag | Effect |
| --- | --- |
| `?lite` | Start in Lite mode (no WebGL) |
| `?quality=low\|medium\|high` | Force a rendering tier instead of auto-detecting |
| `?debug&snap` | Disable camera easing (used for automated screenshots) |

## Editing content

**All public text lives in [`src/content/site.ts`](src/content/site.ts).** Change it there and
everything else (navigation, scroll choreography, camera stops) adapts automatically.

- Values set to `PLACEHOLDER` render as a dashed *"— to be confirmed"* label. Replace them with real values.
- Lines marked `// DRAFT` are copy written from your brief, for you to approve or rewrite. They contain no invented facts.
- Each project has a `status` (`Ongoing development`, `Academic project`, `Early research & setup`, `Concept`, `Completed`, `Experiment`, `Ambition`). Keep these honest — they drive the coloured status chips.
- Add more projects to `otherWork` to fill the *Other work* chapter.
- Each skill has `validated` and `evidence`. When you set `validated: true`, the card shows *Validated — evidence* instead of *In development*.
- Contact details: `contact.email` and `contact.phone` are set. Add the LinkedIn / GitHub `href`s.

Images live in `public/media/`. Replace a file with the same name, or point `site.ts` at a new one.

## Deploying (Netlify — recommended)

Your other projects are already on Netlify, and the contact form is wired for **Netlify Forms**.

1. Push this repository to GitHub.
2. In Netlify: **Add new site → Import an existing project** → choose the repo.
3. Build settings are read from `netlify.toml` (`npm run build`, publish `dist`, Node 22).
4. Deploy. In **Site configuration → Forms**, enable form detection if prompted. Submissions to the
   `contact` form appear in the Netlify dashboard (you can add email notifications there).

Other static hosts (Vercel, Cloudflare Pages, GitHub Pages) work too: build with `npm run build`
and serve `dist/`. On those hosts the form shows a polite fallback — once `contact.email` is set it
opens the visitor's email app instead.

## How it works

```
src/
  content/site.ts      all copy, links, statuses, placeholders
  state/store.ts       UI store (React) + per-frame world state (no re-renders)
  lib/                 quality tiers, scroll→camera mapping, generative audio, procedural textures
  world/               React Three Fiber scene
    CameraRig.tsx      scroll position → camera spline, fog, sky, sun, exposure, framing
    keyframes.ts       one camera/atmosphere keyframe per chapter stop
    materials.ts       PBR materials with world-space triplanar procedural concrete
    effects/           sky, light shafts, dust, particle figure, self-assembling blocks
    zones/             one file per district of the world
  sections/            semantic HTML for each chapter
  ui/                  loader, header, chapter menu, progress rail, intro, scroll reveals
```

- **Scroll model.** Every element with `data-anchor` is a camera stop. Their positions are measured on
  every layout refresh, and the scroll position becomes a fractional stop index that drives a
  Catmull-Rom camera path plus all atmospheric parameters. You can edit content freely; nothing is
  timed to pixels. If you add or remove an anchor, add or remove the matching entry in `world/keyframes.ts`
  (same order). A dev-mode console warning tells you when they differ.
- **Construction.** Districts are instanced, procedurally generated blocks that assemble as you approach.
  Nothing is downloaded except fonts and your photographs.
- **Quality tiers** (`lib/quality.ts`) choose the particle counts, shadows, reflections, post-processing and
  pixel ratio. They're picked from device signals and lowered live if the frame rate drops.
- **Fallbacks.** No WebGL, a lost GPU context, or a render error all switch automatically to Lite mode.
  `prefers-reduced-motion` skips the intro, smooth scrolling, camera sway and text animations.
- **Sound** is generated live with the Web Audio API. It is off by default and starts only when the
  visitor chooses *Enter with sound* or the sound toggle.

## Known limitations

- The two Netlify project sites could not be fetched from the build environment, so the project chapters
  use the brief and the supplied logos/renders. Review the copy against your live sites.
- The 3D bundle is ~370 kB gzipped (three.js + helpers). It's lazy-loaded behind the loader, so the page
  shell and text arrive first.
- The particle figure in the opening is deliberately anonymous. A photoreal likeness would need a 3D scan.
- The world is fully procedural. Photoreal hero assets (scanned models, HDR skies) could be layered in
  later, at the cost of download size.
- Visual QA was done in headless Chromium (software rendering) at desktop and iPhone sizes. Check on
  your own devices, especially Safari on iOS, before sharing widely.
