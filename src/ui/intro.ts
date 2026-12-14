import gsap from 'gsap'
import { world, ui } from '../state/store'
import { audio } from '../lib/audio'
import { lockScroll } from '../lib/scroll'

let tween: gsap.core.Tween | null = null
let heroShown = false

function revealHero(fast = false) {
  if (heroShown) return
  heroShown = true
  const els = document.querySelectorAll<HTMLElement>('[data-hero]')
  if (ui.get().reducedMotion) {
    gsap.set(els, { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' })
    return
  }
  gsap.fromTo(
    els,
    { autoAlpha: 0, y: 40, clipPath: 'inset(0% 0% 100% 0%)' },
    { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: fast ? 1 : 1.8, ease: 'expo.out', stagger: fast ? 0.06 : 0.14 },
  )
}

function finish() {
  world.intro = 1
  ui.set({ phase: 'live' })
  lockScroll(false)
  revealHero()
}

/** Hide hero copy until the world has been built. */
export function prepareHero() {
  gsap.set('[data-hero]', { autoAlpha: 0 })
}

export function startIntro(withSound: boolean) {
  if (withSound) {
    audio.enable().catch(() => undefined)
    ui.set({ sound: true })
  }
  const { reducedMotion, lite } = ui.get()
  window.scrollTo(0, 0)
  if (reducedMotion || lite) {
    finish()
    return
  }
  ui.set({ phase: 'intro' })
  lockScroll(true)
  let impacted = false
  tween = gsap.to(world, {
    intro: 1,
    duration: 13,
    ease: 'none',
    onUpdate: () => {
      if (!impacted && world.intro > 0.55) {
        impacted = true
        audio.impact()
      }
      if (world.intro > 0.84) revealHero()
    },
    onComplete: finish,
  })
}

export function skipIntro() {
  if (!tween) return finish()
  tween.kill()
  gsap.to(world, {
    intro: 1,
    duration: 1.6,
    ease: 'power2.inOut',
    onUpdate: () => {
      if (world.intro > 0.84) revealHero(true)
    },
    onComplete: finish,
  })
  revealHero(true)
}
