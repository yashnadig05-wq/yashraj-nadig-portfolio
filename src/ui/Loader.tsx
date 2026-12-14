import { useEffect, useState } from 'react'
import { useUI } from '../state/store'
import { startIntro } from './intro'

export function Loader() {
  const progress = useUI((s) => s.loadProgress)
  const phase = useUI((s) => s.phase)
  const reduced = useUI((s) => s.reducedMotion)
  const [shown, setShown] = useState(0)

  // ease the displayed number so it never jumps
  useEffect(() => {
    let raf = 0
    const tick = () => {
      setShown((v) => {
        const next = v + (progress - v) * 0.08
        return Math.abs(progress - next) < 0.002 ? progress : next
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [progress])

  const ready = progress >= 1 && shown > 0.98
  const hidden = phase !== 'loading' && phase !== 'ready'

  return (
    <div className="loader" data-hidden={hidden} role="dialog" aria-modal="true" aria-label="Loading the experience" aria-hidden={hidden}>
      <div className="loader__inner">
        <p className="loader__eyebrow">Yashraj N. Nadig</p>
        <p className="loader__title">
          The world is <em>assembling</em>
        </p>
        <div className="loader__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shown * 100)}>
          <span style={{ transform: `scaleX(${shown})` }} />
        </div>
        <div className="loader__meta">
          <span>{ready ? 'Ready' : 'Building structures'}</span>
          <span>{String(Math.round(shown * 100)).padStart(3, '0')}</span>
        </div>
        <div className="loader__actions" data-show={ready}>
          <button className="btn" onClick={() => startIntro(true)} disabled={!ready} tabIndex={ready ? 0 : -1}>
            Enter with sound
          </button>
          <button className="btn btn--ghost" onClick={() => startIntro(false)} disabled={!ready} tabIndex={ready ? 0 : -1}>
            Enter in silence
          </button>
        </div>
        <p className="loader__note">{reduced ? 'Reduced motion is on — the opening sequence will be skipped.' : 'Headphones recommended. Sound stays off unless you choose it.'}</p>
      </div>
    </div>
  )
}
