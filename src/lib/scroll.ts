import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { world, ui } from '../state/store'
import { chapters } from '../content/site'

gsap.registerPlugin(ScrollTrigger)

let positions: number[] = []
let lenis: Lenis | null = null

/** Measure every [data-anchor] element: the scroll position at which it is centred. */
export function measureAnchors() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-anchor]'))
  const max = document.documentElement.scrollHeight - window.innerHeight
  world.anchors = els.map((el) => el.dataset.anchor!)
  positions = els.map((el) => {
    const r = el.getBoundingClientRect()
    const top = r.top + window.scrollY
    return Math.min(max, Math.max(0, top + r.height / 2 - window.innerHeight / 2))
  })
  // Guarantee monotonic order so interpolation never inverts.
  for (let i = 1; i < positions.length; i++) positions[i] = Math.max(positions[i], positions[i - 1] + 1)
  update(window.scrollY)
}

function update(y: number) {
  if (!positions.length) return
  let f = 0
  if (y <= positions[0]) f = 0
  else if (y >= positions[positions.length - 1]) f = positions.length - 1
  else {
    for (let i = 0; i < positions.length - 1; i++) {
      const a = positions[i]
      const b = positions[i + 1]
      if (y >= a && y <= b) {
        f = i + (y - a) / (b - a)
        break
      }
    }
  }
  world.anchor = f
  // Active chapter: the last chapter whose anchor we have reached (with a little lead).
  const reached = Math.round(f + 0.15)
  let active = chapters[0].id
  for (const c of chapters) {
    const idx = world.anchors.indexOf(c.anchor)
    if (idx >= 0 && idx <= reached) active = c.id
  }
  ui.set({ activeChapter: active })
}

let initialised = false
export function initScroll(reducedMotion: boolean) {
  if (initialised) return
  initialised = true
  if (!reducedMotion) {
    lenis = new Lenis({ duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 3.2), smoothWheel: true, wheelMultiplier: 0.9 })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((time) => lenis?.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)
  }
  const onScroll = () => update(window.scrollY)
  window.addEventListener('scroll', onScroll, { passive: true })
  ScrollTrigger.addEventListener('refresh', measureAnchors)
  window.addEventListener('resize', () => ScrollTrigger.refresh())
  measureAnchors()
  // Re-measure as images/fonts settle.
  setTimeout(() => ScrollTrigger.refresh(), 600)
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
}

export function lockScroll(lock: boolean) {
  if (lock) {
    lenis?.stop()
    document.documentElement.classList.add('is-locked')
  } else {
    lenis?.start()
    document.documentElement.classList.remove('is-locked')
  }
}

export function scrollToAnchor(name: string) {
  const el = document.querySelector<HTMLElement>(`[data-anchor="${name}"]`)
  if (!el) return
  const section = el.closest('section') ?? el
  const y = section.getBoundingClientRect().top + window.scrollY
  if (lenis) lenis.scrollTo(y, { duration: 2.2 })
  else window.scrollTo({ top: y, behavior: ui.get().reducedMotion ? 'auto' : 'smooth' })
  // Move keyboard focus to the chapter heading for screen-reader / keyboard users.
  const heading = section.querySelector<HTMLElement>('h1, h2')
  if (heading) {
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
}
