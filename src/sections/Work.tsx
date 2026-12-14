import { useState, type FormEvent } from 'react'
import { projects, otherWork, skills, future, contact, media, isPlaceholder, type Project } from '../content/site'
import { ui, world } from '../state/store'
import { audio } from '../lib/audio'
import { scrollToAnchor } from '../lib/scroll'
import { Value } from './Placeholder'

const SPICE_COLOURS: Record<string, string> = {
  'Byadgi chilli': '#a3261a',
  'Curry leaves': '#3d6a26',
  Coriander: '#b9a067',
  Ashwagandha: '#c9b08a',
  'Black pepper': '#3a2e25',
  Moringa: '#6f9436',
  Turmeric: '#d89220',
}

function ProjectSection({ p, flip, first }: { p: Project; flip: boolean; first: boolean }) {
  return (
    <section id={p.id} className={`chapter project${flip ? ' project--flip' : ''}`} data-anchor={p.anchor} aria-labelledby={`${p.id}-title`}>
      <div className="project__inner">
        {first && (
          <p className="kicker" style={{ marginBottom: '3rem' }}>
            Chapter 06 — Projects &amp; Creations
          </p>
        )}
        <div className="project__grid">
          <div className="panel--scrim">
            <div className="project__index" aria-hidden="true">
              {p.index}
            </div>
            <h2 id={`${p.id}-title`} className="project__title" data-reveal="chars">
              {p.title}
            </h2>
            {p.tagline && <p className="project__tagline">{p.tagline}</p>}
            <div className="project__meta">
              <span className="chip" data-status={p.status}>
                {p.status}
              </span>
              <span className="project__cat">{p.category}</span>
            </div>
            <p className="lede" data-reveal="words">
              {p.description}
            </p>
            <dl className="project__dl">
              <dt>Purpose</dt>
              <dd>{p.purpose}</dd>
              <dt>My role</dt>
              <dd>
                <Value value={p.role} label="Your role & contribution" />
              </dd>
            </dl>
            {p.details && (
              <>
                <p className="label">{p.details.label}</p>
                <ul className="specimens" data-reveal="stagger">
                  {p.details.items.map((s, i) => (
                    <li key={s} style={{ ['--c' as string]: SPICE_COLOURS[s] ?? '#c9a96a' }}>
                      {s}
                      <small>Specimen 0{i + 1}</small>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {p.layers && (
              <div className="layers" data-reveal="stagger">
                {p.layers.map((l) => (
                  <div className="layer" key={l.label}>
                    <h4>{l.label}</h4>
                    <span className="chip" data-status={l.status}>
                      {l.status}
                    </span>
                    <p>{l.body}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="project__disclaimer">{p.disclaimer}</p>
            {p.link ? (
              <a className="btn" href={p.link} target="_blank" rel="noopener noreferrer" onMouseEnter={() => audio.tick(1.2)}>
                Visit the live site <span className="btn__arrow">↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <span className="placeholder">◌ Website / demo — to be added</span>
            )}
          </div>

          <div className="project__visual">
            {p.id === 'aeriva' ? (
              <div className="render-stack">
                <figure data-reveal="clip">
                  <div className="emblem-card emblem-card--dark" style={{ aspectRatio: '16 / 10' }}>
                    <img src={p.emblem} alt="Aeriva emblem — a leaf-green ribbon A wrapped around a DNA helix" loading="lazy" />
                  </div>
                </figure>
                {p.images.map((img) => (
                  <figure key={img.src} data-reveal="clip" data-start="top 75%">
                    <img src={img.src} alt={img.alt} loading="lazy" />
                    {img.caption && <figcaption>{img.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            ) : p.id === 'yathi-exports' ? (
              <>
                <p className="project__visual-label">Brand mark — in development</p>
                <div className="emblem-card" data-reveal="clip">
                  <img src={p.emblem} alt="Yathi emblem — a sapling growing from a Y with roots over furrowed fields" loading="lazy" />
                </div>
              </>
            ) : (
              <>
              <p className="project__visual-label">Brand identity</p>
              <div className="emblem-card" data-reveal="clip">
                <img src={p.images[0]?.src ?? p.emblem} alt={p.images[0]?.alt ?? `${p.title} emblem`} loading="lazy" />
              </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Projects() {
  return (
    <>
      {projects.map((p, i) => (
        <ProjectSection key={p.id} p={p} flip={i % 2 === 1} first={i === 0} />
      ))}
      <section id="other-work" className="chapter other" data-anchor="project-other" aria-labelledby="other-title">
        <div className="panel panel--wide panel--scrim">
          <p className="kicker">Other work</p>
          <h2 id="other-title" className="display display--md" data-reveal="lines">
            The next installation <em>is being prepared.</em>
          </h2>
          <p className="body">
            Websites, experiments, prototypes and design work will appear here as they are confirmed. Only finished or clearly-labelled work is shown.
          </p>
        </div>
        <div className="other-grid" data-reveal="stagger">
          {otherWork.map((w) => (
            <a key={w.title} className="other-card" href={w.link} target="_blank" rel="noopener noreferrer">
              <span className="chip" data-status={w.status}>
                {w.status}
              </span>
              <h3>{w.title}</h3>
              <p className="body" style={{ margin: 0 }}>
                {w.description}
              </p>
            </a>
          ))}
          {otherWork.length === 0 && (
            <div className="other-card other-card--empty">
              <span className="placeholder">◌ Additional projects — to be added</span>
              <p style={{ margin: 0 }}>An empty plinth, kept on purpose. Add confirmed work in <code>src/content/site.ts</code>.</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export function Skills() {
  const set = (i: number) => {
    world.skill = i
    ui.set({ activeSkill: i })
  }
  return (
    <section id="skills" className="chapter skills chapter--tall" data-anchor="skills" aria-labelledby="skills-title">
      <div className="panel panel--wide panel--scrim">
        <p className="kicker">{skills.kicker}</p>
        <h2 id="skills-title" className="display" data-reveal="lines">
          {skills.headline[0]} <em>{skills.headline[1]}</em>
        </h2>
        <p className="body">{skills.note}</p>
      </div>
      <ul className="skill-grid" style={{ listStyle: 'none', padding: 0 }} data-reveal="stagger" onMouseLeave={() => set(-1)}>
        {skills.items.map((s, i) => (
          <li
            key={s.title}
            className="skill"
            tabIndex={0}
            onMouseEnter={() => {
              set(i)
              audio.tick(0.9 + i * 0.06)
            }}
            onFocus={() => set(i)}
            onBlur={() => set(-1)}
          >
            <span className="skill__num">0{i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <span className="skill__state">{s.validated ? `Validated${s.evidence ? ' — ' + s.evidence : ''}` : 'In development'}</span>
          </li>
        ))}
        <li className="skill skill--note">
          <span className="skill__num">+</span>
          <p>Each area gains a “validated” mark only when there is evidence behind it — a project, a result, a reference.</p>
        </li>
      </ul>
    </section>
  )
}

export function Future() {
  return (
    <section id="future" className="chapter future" data-anchor="future" aria-labelledby="future-title">
      <div className="future__sticky">
        <p className="kicker">{future.kicker}</p>
        <h2 id="future-title" className="future__statement" data-reveal="track">
          {future.statement.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </h2>
        <p className="label" style={{ marginTop: '5vh' }}>
          {future.label}
        </p>
        <ol className="ambitions" style={{ marginTop: 0 }}>
          {future.ambitions.map((a, i) => (
            <li key={a}>
              <small>0{i + 1}</small>
              {a}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Contact() {
  const [status, setStatus] = useState<{ kind: '' | 'ok' | 'err'; text: string }>({ kind: '', text: '' })
  const [sending, setSending] = useState(false)
  const hasEmail = !isPlaceholder(contact.email)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if ((data.get('bot-field') as string)?.length) return
    setSending(true)
    setStatus({ kind: '', text: 'Sending…' })
    try {
      const body = new URLSearchParams(data as unknown as Record<string, string>).toString()
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setStatus({ kind: 'ok', text: 'Thank you — your message has arrived. I will reply soon.' })
      audio.tick(1.5)
    } catch {
      if (hasEmail) {
        const subject = encodeURIComponent(`Hello from ${data.get('name') ?? 'your website'}`)
        const msg = encodeURIComponent(String(data.get('message') ?? ''))
        window.location.href = `mailto:${contact.email}?subject=${subject}&body=${msg}`
        setStatus({ kind: 'ok', text: 'Opening your email app to send the message…' })
      } else {
        setStatus({ kind: 'err', text: 'The form becomes active once the site is deployed on Netlify. Please use the links for now.' })
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="contact" className="chapter contact chapter--top" data-anchor="contact" aria-labelledby="contact-title">
      <div style={{ width: '100%' }}>
        <div className="contact-grid">
          <div className="panel--scrim">
            <p className="kicker">{contact.kicker}</p>
            <h2 id="contact-title" className="display" data-reveal="lines">
              {contact.headline[0]} <em>{contact.headline[1]}</em>
            </h2>
            <ul className="links">
              <li>
                <span className="label" style={{ margin: 0 }}>
                  Email
                </span>
                {hasEmail ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : <Value value={contact.email} label="Email" />}
              </li>
              {contact.links.map((l) => (
                <li key={l.label}>
                  <span className="label" style={{ margin: 0 }}>
                    {l.label}
                  </span>
                  {isPlaceholder(l.href) ? (
                    <Value value={l.href} label={l.label} />
                  ) : (
                    <a href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.href.replace(/^https?:\/\/(www\.)?/, '')} ↗
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <figure className="contact-portrait" data-reveal="clip">
              <img src={media.gardenSuit} alt="Yashraj Nadig standing in a black suit on a garden path at golden hour" loading="lazy" />
            </figure>
          </div>

          <form className="form" name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={onSubmit} aria-describedby="form-status">
            <input type="hidden" name="form-name" value="contact" />
            <p hidden>
              <label>
                Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
              </label>
            </p>
            <div className="field">
              <label htmlFor="f-name">Your name</label>
              <input id="f-name" name="name" required autoComplete="name" />
            </div>
            <div className="field">
              <label htmlFor="f-email">Email</label>
              <input id="f-email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="f-msg">Message</label>
              <textarea id="f-msg" name="message" rows={5} required />
            </div>
            <button className="btn" type="submit" disabled={sending}>
              {sending ? 'Sending' : 'Send message'} <span className="btn__arrow">→</span>
            </button>
            <p id="form-status" className="form__status" data-kind={status.kind} role="status">
              {status.text}
            </p>
          </form>
        </div>

        <div className="closing">
          <p className="closing__line" data-reveal="lines">
            {contact.closing}
          </p>
          <img className="closing__sig" src={media.signature} alt="Signature of Yashraj Nadig" loading="lazy" />
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Yashraj N. Nadig</span>
      <span>The Living Architecture</span>
      <button onClick={() => scrollToAnchor('hero')}>Back to the beginning ↑</button>
    </footer>
  )
}
