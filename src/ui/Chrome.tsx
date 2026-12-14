import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ui, useUI, world } from '../state/store'
import { chapters, media } from '../content/site'
import { scrollToAnchor } from '../lib/scroll'
import { audio } from '../lib/audio'
import { skipIntro } from './intro'

function SoundToggle() {
  const on = useUI((s) => s.sound)
  return (
    <button
      className="tool"
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={async () => {
        if (on) {
          audio.disable()
          ui.set({ sound: false })
        } else {
          await audio.enable().catch(() => undefined)
          ui.set({ sound: true })
          audio.tick()
        }
      }}
    >
      <span className="tool__bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="tool__text">{on ? 'Sound on' : 'Sound off'}</span>
    </button>
  )
}

function LiteToggle() {
  const lite = useUI((s) => s.lite)
  const failed = useUI((s) => s.webglFailed)
  if (failed) return null
  return (
    <button className="tool" aria-pressed={lite} onClick={() => ui.set({ lite: !lite })} title="Switch between the full 3D experience and a lighter version">
      <span>{lite ? '3D' : 'Lite'}</span>
      <span className="sr-only">{lite ? 'Switch to the full 3D experience' : 'Switch to a lighter experience without 3D'}</span>
    </button>
  )
}

export function Header() {
  const phase = useUI((s) => s.phase)
  const menuOpen = useUI((s) => s.menuOpen)
  return (
    <header className="header" data-show={phase === 'live' || phase === 'intro'}>
      <a className="header__mark" href="#top" onClick={(e) => { e.preventDefault(); scrollToAnchor('hero') }} aria-label="Yashraj Nadig — back to the beginning">
        <img src={media.signature} alt="" width={47} height={40} />
        <span>The Living Architecture</span>
      </a>
      <div className="header__tools">
        <SoundToggle />
        <LiteToggle />
        <button className="tool" aria-expanded={menuOpen} aria-controls="chapter-menu" onClick={() => { ui.set({ menuOpen: !menuOpen }); audio.tick(0.8) }}>
          <span>{menuOpen ? 'Close' : 'Index'}</span>
        </button>
      </div>
    </header>
  )
}

export function Menu() {
  const open = useUI((s) => s.menuOpen)
  const active = useUI((s) => s.activeChapter)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ui.set({ menuOpen: false })
      if (e.key === 'Tab' && listRef.current) {
        const items = Array.from(listRef.current.querySelectorAll<HTMLButtonElement>('button'))
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <nav id="chapter-menu" className="menu" data-open={open} aria-label="Chapters" aria-hidden={!open} inert={!open}>
      <div className="menu__aside">
        <p>A world built from identity, curiosity and ambition. Travel to any chapter.</p>
        <p className="label">Yashraj N. Nadig · {new Date().getFullYear()}</p>
      </div>
      <ul className="menu__list" ref={listRef}>
        {chapters.map((c, i) => (
          <li key={c.id} style={{ animationDelay: `${0.05 + i * 0.04}s` }}>
            <button
              className="menu__link"
              aria-current={active === c.id}
              onMouseEnter={() => audio.tick(1 + i * 0.03)}
              onClick={() => {
                ui.set({ menuOpen: false })
                scrollToAnchor(c.anchor)
              }}
            >
              <span>{String(i).padStart(2, '0')}</span>
              <span>{c.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function ProgressRail() {
  const phase = useUI((s) => s.phase)
  const active = useUI((s) => s.activeChapter)
  const fill = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.min(1, window.scrollY / max)
      if (fill.current) fill.current.style.transform = `scaleY(${p})`
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }
    gsap.ticker.add(update)
    return () => gsap.ticker.remove(update)
  }, [])

  return (
    <>
      <nav className="rail" data-show={phase === 'live'} aria-label="Chapter progress">
        <div className="rail__track" aria-hidden="true">
          <span className="rail__fill" ref={fill} />
        </div>
        {chapters.map((c) => (
          <button key={c.id} className="rail__item" aria-current={active === c.id} onClick={() => scrollToAnchor(c.anchor)}>
            <span className="rail__label">{c.label}</span>
            <span className="rail__dot" aria-hidden="true" />
          </button>
        ))}
      </nav>
      <div className="progress-bar" aria-hidden="true">
        <span ref={bar} />
      </div>
    </>
  )
}

export function SkipIntro() {
  const phase = useUI((s) => s.phase)
  if (phase !== 'intro') return null
  return (
    <button className="btn btn--ghost skip-intro" onClick={skipIntro}>
      Skip intro
    </button>
  )
}

const LITE_TINTS: Record<string, string> = {
  prologue: '#17140f',
  identity: '#12151b',
  origins: '#2a1a0e',
  academics: '#151a20',
  learning: '#15130f',
  interests: '#1b1510',
  projects: '#14170f',
  skills: '#141414',
  future: '#2f1d0c',
  contact: '#0d0c0b',
}

/** Static cinematic backdrop used when 3D is off, unavailable, or too heavy. */
export function LiteBackdrop() {
  const active = useUI((s) => s.activeChapter)
  return (
    <div className="lite-backdrop" style={{ ['--lite-a' as string]: LITE_TINTS[active] ?? '#17140f' }} aria-hidden="true">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <g stroke="rgba(201,169,106,0.35)" strokeWidth="1" fill="none">
          <path d="M0 760 L1600 760" />
          <path d="M800 760 L-400 1400 M800 760 L2000 1400 M800 760 L400 1400 M800 760 L1200 1400" />
          <rect x="640" y="250" width="70" height="510" />
          <rect x="890" y="250" width="70" height="510" />
          <rect x="610" y="210" width="380" height="40" />
          <rect x="770" y="80" width="40" height="680" stroke="rgba(236,230,216,0.15)" />
        </g>
      </svg>
    </div>
  )
}

/** Mirrors pointer position into the 3D world for parallax. */
export function usePointer() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      world.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
}
