import { useState } from 'react'
import { learning, interests, media } from '../content/site'
import { ui, world } from '../state/store'
import { audio } from '../lib/audio'

const NODE_POS = [
  { x: 50, y: 17 },
  { x: 83, y: 50 },
  { x: 50, y: 83 },
  { x: 17, y: 50 },
]

function MindMap() {
  const [active, setActive] = useState(-1)
  const set = (i: number) => {
    if (i === active) return
    setActive(i)
    world.learning = i
    ui.set({ activeLearning: i })
    if (i >= 0) audio.tick(1 + i * 0.12)
  }
  const pairs: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]
  const current = active >= 0 ? learning.modes[active] : null

  return (
    <div>
      <div className="mind" onMouseLeave={() => set(-1)} role="group" aria-label="Interactive diagram of four connected learning approaches">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <style>{`.mind__link[data-on='true']{stroke-dasharray:1.2 1.6;animation:mdash 1.6s linear infinite}@keyframes mdash{to{stroke-dashoffset:-11.2}}`}</style>
          {pairs.map(([a, b]) => (
            <line
              key={`${a}${b}`}
              className="mind__link"
              data-on={active === a || active === b}
              x1={NODE_POS[a].x}
              y1={NODE_POS[a].y}
              x2={NODE_POS[b].x}
              y2={NODE_POS[b].y}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {NODE_POS.map((p, i) => (
            <line key={'c' + i} className="mind__link" data-on={active === i} x1={p.x} y1={p.y} x2={50} y2={50} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <div className="mind__core">Mind</div>
        {learning.modes.map((m, i) => (
          <button
            key={m.key}
            className="mind__node"
            style={{ left: `${NODE_POS[i].x}%`, top: `${NODE_POS[i].y}%`, width: '31%' }}
            aria-pressed={active === i}
            onMouseEnter={() => set(i)}
            onFocus={() => set(i)}
            onClick={() => set(active === i ? -1 : i)}
          >
            <span>
              {m.title}
              <small>0{i + 1}</small>
            </span>
          </button>
        ))}
      </div>
      <p className="body mind__readout" aria-live="polite">
        {current ? (
          <>
            <strong style={{ color: 'var(--ivory)', fontWeight: 500 }}>{current.title}.</strong> {current.body}
          </>
        ) : (
          'Hover, tap or tab through the four approaches to see how each connects to the others.'
        )}
      </p>
    </div>
  )
}

export function Learning() {
  return (
    <section id="learning" className="chapter chapter--tall" data-anchor="learning" aria-labelledby="learning-title">
      <div className="learning-grid">
        <div className="panel panel--scrim">
          <p className="kicker">{learning.kicker}</p>
          <h2 id="learning-title" className="display display--md" data-reveal="chars">
            {learning.headline[0]} <em>{learning.headline[1]}</em>
          </h2>
          <p className="lede" data-reveal="words">
            {learning.intro}
          </p>
          <hr className="rule" />
          <p className="label">{learning.tendenciesLabel}</p>
          <ul className="tags tags--gold" data-reveal="stagger">
            {learning.tendencies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="label">{learning.motivationsLabel}</p>
          <ul className="tags" data-reveal="stagger">
            {learning.motivations.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="aspiration" data-reveal>
            <p className="label">Aspiration</p>
            <p>{learning.ambition}</p>
          </div>
        </div>
        <MindMap />
      </div>
    </section>
  )
}

export function Interests() {
  return (
    <section id="interests" className="chapter interests chapter--tall" data-anchor="interests" aria-labelledby="interests-title">
      <div className="panel panel--wide panel--scrim">
        <p className="kicker">{interests.kicker}</p>
        <h2 id="interests-title" className="display" data-reveal="lines">
          {interests.headline[0]} <em>{interests.headline[1]}</em>
        </h2>
        <p className="body">{interests.note}</p>
      </div>
      <ul className="interest-list" data-reveal="rows">
        {interests.groups.map((g, i) => (
          <li key={g.title} className="interest" tabIndex={g.image ? 0 : undefined} onMouseEnter={() => audio.tick(0.9 + i * 0.05)}>
            <span className="interest__num">0{i + 1}</span>
            <h3 className="interest__title">{g.title}</h3>
            <p className="interest__items" style={{ margin: 0 }}>
              {g.items.map((it) => (
                <span key={it}>{it}</span>
              ))}
            </p>
            {g.image && (
              <figure className="interest__img" aria-hidden="true">
                <img src={g.image} alt="" loading="lazy" />
                {g.caption && <figcaption>{g.caption}</figcaption>}
              </figure>
            )}
          </li>
        ))}
      </ul>
      <div className="travel-strip">
        <img src={media.hillsTravel} alt="Yashraj smiling on a hilltop above forested valleys" loading="lazy" />
        <figure>
          <img src={media.motorcycle} alt="Yashraj's matte black classic motorcycle" loading="lazy" />
          <figcaption>My motorcycle</figcaption>
        </figure>
      </div>
      <div className="screen panel--scrim">
        <p className="label">{interests.screenLabel}</p>
        <ul data-reveal="stagger">
          {interests.screen.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
