import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * Declarative scroll reveals. Each element opts in with data-reveal="…".
 * Every chapter uses different variants so nothing feels like a repeated fade.
 * Initial hidden states are applied by JS only — without JS, content is visible.
 */
export function initReveals(root: HTMLElement, reduced: boolean) {
  if (reduced) return () => undefined
  const ctx = gsap.context(() => {
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      const kind = el.dataset.reveal
      const start = el.dataset.start ?? 'top 82%'
      const st = { trigger: el, start, once: true }

      switch (kind) {
        case 'lines': {
          const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' })
          gsap.from(split.lines, { yPercent: 110, duration: 1.5, ease: 'expo.out', stagger: 0.1, scrollTrigger: st })
          break
        }
        case 'chars': {
          const split = SplitText.create(el, { type: 'chars,words', mask: 'words' })
          gsap.from(split.chars, { yPercent: 120, rotate: 6, duration: 1.3, ease: 'expo.out', stagger: 0.022, scrollTrigger: st })
          break
        }
        case 'words': {
          const split = SplitText.create(el, { type: 'words' })
          gsap.from(split.words, { autoAlpha: 0, filter: 'blur(10px)', y: 12, duration: 1.3, ease: 'power3.out', stagger: 0.035, scrollTrigger: st })
          break
        }
        case 'clip':
          gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut', scrollTrigger: st })
          gsap.from(el.querySelectorAll('img'), { scale: 1.25, duration: 2.4, ease: 'expo.out', scrollTrigger: st })
          break
        case 'clip-side':
          gsap.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: st })
          break
        case 'stagger':
          gsap.from(el.children, { autoAlpha: 0, y: 28, duration: 1.1, ease: 'power3.out', stagger: 0.08, scrollTrigger: st })
          break
        case 'rows':
          gsap.from(el.children, { autoAlpha: 0, x: -40, duration: 1.2, ease: 'expo.out', stagger: 0.09, scrollTrigger: st })
          break
        case 'count': {
          const target = parseFloat(el.dataset.value ?? '0')
          const decimals = (el.dataset.value ?? '').split('.')[1]?.length ?? 0
          const o = { v: 0 }
          el.textContent = (0).toFixed(decimals) + (el.dataset.suffix ?? '')
          gsap.to(o, {
            v: target,
            duration: 2.2,
            ease: 'power3.out',
            scrollTrigger: st,
            onUpdate: () => (el.textContent = o.v.toFixed(decimals) + (el.dataset.suffix ?? '')),
          })
          break
        }
        case 'draw':
          gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top 60%', end: 'bottom 60%', scrub: true } })
          break
        case 'track': {
          // the Future statement: lines drift together and gain weight as you scroll
          const lines = el.querySelectorAll('span')
          gsap.fromTo(
            lines,
            { letterSpacing: '0.25em', autoAlpha: 0.08, x: (i) => (i % 2 ? 80 : -80) },
            { letterSpacing: '-0.02em', autoAlpha: 1, x: 0, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: el.closest('section'), start: 'top 70%', end: 'center 55%', scrub: 1 } },
          )
          break
        }
        default:
          gsap.from(el, { autoAlpha: 0, y: 30, duration: 1.2, ease: 'power3.out', scrollTrigger: st })
      }
    })

    // milestone nodes light up as they cross the middle of the viewport
    root.querySelectorAll<HTMLElement>('.milestone').forEach((m) => {
      ScrollTrigger.create({ trigger: m, start: 'top 55%', onEnter: () => m.style.setProperty('--lit', '1'), onLeaveBack: () => m.style.setProperty('--lit', '0') })
    })
  }, root)
  return () => ctx.revert()
}
