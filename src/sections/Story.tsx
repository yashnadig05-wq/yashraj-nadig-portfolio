import { person, identity, origins, academics, media } from '../content/site'
import { scrollToAnchor } from '../lib/scroll'
import { ui } from '../state/store'

export function Hero() {
  return (
    <section id="top" className="chapter hero" data-anchor="hero" aria-labelledby="hero-title">
      <div className="panel panel--wide">
        <p className="kicker" data-hero>
          Prologue — The Living Architecture
        </p>
        <h1 id="hero-title" className="display display--xl hero__name">
          <span data-hero>Yashraj</span>
          <span className="line-2" data-hero>
            Nadig
          </span>
        </h1>
        <p className="hero__tagline" data-hero>
          {person.tagline}
        </p>
        <ul className="hero__roles" data-hero aria-label="Roles">
          {person.roles.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <div className="hero__foot" data-hero>
          <div className="scroll-cue">
            <span className="scroll-cue__line" aria-hidden="true" />
            <span>Scroll to enter the world</span>
          </div>
          <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
            <button className="btn" onClick={() => scrollToAnchor('identity')}>
              Begin the journey <span className="btn__arrow">↓</span>
            </button>
            <button className="btn btn--ghost" onClick={() => ui.set({ menuOpen: true })}>
              All chapters
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Identity() {
  return (
    <section id="identity" className="chapter" data-anchor="identity" aria-labelledby="identity-title">
      <div className="panel panel--wide identity-grid">
        <figure className="portrait" data-reveal>
          <span className="portrait__halo" aria-hidden="true" />
          <img src={media.portraitStudio} alt="Portrait of Yashraj Nadig in a black suit and open-collared black shirt" loading="lazy" width={900} height={1200} />
          <figcaption>Yashraj N. Nadig</figcaption>
        </figure>
        <div className="panel--scrim">
          <p className="kicker">{identity.kicker}</p>
          <h2 id="identity-title" className="display display--md" data-reveal="chars">
            {identity.headline[0]} <em>{identity.headline[1]}</em>
          </h2>
          <p className="lede" data-reveal="words">
            {identity.philosophy}
          </p>
          <dl className="facts" data-reveal="stagger">
            {identity.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

export function Origins() {
  return (
    <section id="origins" className="chapter chapter--tall" data-anchor="origins" aria-labelledby="origins-title">
      <div className="origins-grid">
        <div className="panel panel--scrim">
          <p className="kicker">{origins.kicker}</p>
          <h2 id="origins-title" className="display display--md" data-reveal="lines">
            {origins.headline[0]} <em>{origins.headline[1]}</em>
          </h2>
          {origins.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? 'lede' : 'body'} data-reveal="words">
              {p}
            </p>
          ))}
          <blockquote className="quote" data-reveal>
            {origins.pull}
          </blockquote>
          <p className="label">Chitradurga · Karnataka · India</p>
        </div>
        <div className="origins-photos" aria-label="Photographs in open landscapes">
          <figure data-reveal="clip">
            <img src={media.fieldHorizon} alt="Yashraj standing in a green field beneath a wide evening sky and distant hills" loading="lazy" />
          </figure>
          <figure data-reveal="clip" data-start="top 70%">
            <img src={media.fieldGaze} alt="Yashraj in a black shirt looking down in a field, hills behind" loading="lazy" />
          </figure>
          <figure data-reveal="clip" data-start="top 60%">
            <img src={media.fieldWalk} alt="Yashraj walking through tall grass toward the valley" loading="lazy" />
          </figure>
          <span className="photo-note">Ground · Horizon · Direction</span>
        </div>
      </div>
    </section>
  )
}

export function Academic() {
  return (
    <section id="academics" className="chapter academic" aria-labelledby="academic-title">
      <div className="academic__head panel--scrim">
        <p className="kicker">{academics.kicker}</p>
        <h2 id="academic-title" className="display display--md" data-reveal="lines">
          {academics.headline[0]} <em>{academics.headline[1]}</em>
        </h2>
      </div>
      <div className="timeline">
        <div className="timeline__line" aria-hidden="true">
          <span data-reveal="draw" />
        </div>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {academics.steps.map((s) => {
            const numeric = /^[\d.]+%$/.test(s.result)
            return (
              <li key={s.anchor} className="milestone" data-anchor={s.anchor}>
                <span className="milestone__node" aria-hidden="true" />
                <div className="milestone__card panel--scrim">
                  <p className="milestone__stage">{s.stage}</p>
                  <h3 className="milestone__inst" data-reveal="lines">
                    {s.institution}
                  </h3>
                  <p className="milestone__detail" data-reveal>
                    {s.detail}
                  </p>
                  <div className="milestone__result">
                    {numeric ? (
                      <strong data-reveal="count" data-value={s.result.replace('%', '')} data-suffix="%">
                        {s.result}
                      </strong>
                    ) : (
                      <strong style={{ fontSize: 'clamp(1.6rem,3vw,2.4rem)', fontStyle: 'italic' }}>{s.result}</strong>
                    )}
                    <span>{numeric ? 'Result' : 'Status'}</span>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="why panel--scrim">
        <p className="label">Why entrepreneurship</p>
        <p className="lede" data-reveal="words">
          {academics.why}
        </p>
      </div>
    </section>
  )
}
