import { lazy, Suspense, useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ui, useUI } from './state/store'
import { detectTier, hasWebGL, prefersReducedMotion } from './lib/quality'
import { initScroll, lockScroll } from './lib/scroll'
import { initReveals } from './ui/reveal'
import { prepareHero } from './ui/intro'
import { Loader } from './ui/Loader'
import { Header, Menu, ProgressRail, SkipIntro, LiteBackdrop, usePointer } from './ui/Chrome'
import { Hero, Identity, Origins, Academic } from './sections/Story'
import { Learning, Interests } from './sections/Mind'
import { Projects, Skills, Future, Contact, Footer } from './sections/Work'
import { Interlude } from './sections/Interlude'

const World = lazy(() => import('./world/World'))

export default function App() {
  const mainRef = useRef<HTMLElement>(null)
  const lite = useUI((s) => s.lite)
  const tier = useUI((s) => s.tier)
  const chapter = useUI((s) => s.activeChapter)
  usePointer()

  useEffect(() => {
    const reducedMotion = prefersReducedMotion()
    const webgl = hasWebGL()
    const params = new URLSearchParams(location.search)
    const forcedLite = params.has('lite')
    const forcedTier = params.get('quality') as 'low' | 'medium' | 'high' | null
    ui.set({
      reducedMotion,
      tier: forcedTier ?? detectTier(),
      lite: !webgl || forcedLite,
      webglFailed: !webgl,
      loadProgress: 0.1,
    })
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    lockScroll(true)
    initScroll(reducedMotion)
    prepareHero()

    let cleanup = () => undefined as void
    document.fonts.ready.then(() => {
      if (mainRef.current) cleanup = initReveals(mainRef.current, reducedMotion)
      ScrollTrigger.refresh()
      const s = ui.get()
      ui.set({ loadProgress: s.lite ? 1 : Math.max(s.loadProgress, 0.45) })
    })
    return () => cleanup()
  }, [])

  // Lite mode switched on at runtime (or 3D failed) → finish loading immediately.
  useEffect(() => {
    if (lite && ui.get().loadProgress < 1) ui.set({ loadProgress: 1 })
  }, [lite])

  return (
    <>
      <a className="skip-link" href="#identity">
        Skip to content
      </a>
      {lite ? (
        <LiteBackdrop />
      ) : (
        <Suspense fallback={null}>
          <World tier={tier} />
        </Suspense>
      )}
      <div className="world-shade" data-side={chapter === 'identity' ? 'right' : 'left'} aria-hidden="true" />
      <Loader />
      <Header />
      <Menu />
      <ProgressRail />
      <SkipIntro />
      <main id="main" ref={mainRef}>
        <Hero />
        <Interlude index="01" label="Identity" />
        <Identity />
        <Interlude index="02" label="Origins" />
        <Origins />
        <Interlude index="03" label="Academic journey" />
        <Academic />
        <Interlude index="04" label="Think & learn" />
        <Learning />
        <Interlude index="05" label="Interests" />
        <Interests />
        <Interlude index="06" label="Projects & creations" />
        <Projects />
        <Interlude index="07" label="Capabilities" />
        <Skills />
        <Interlude index="08" label="Future vision" />
        <Future />
        <Interlude index="09" label="Contact" />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
