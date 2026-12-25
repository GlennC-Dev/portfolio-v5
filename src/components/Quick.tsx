import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CaretDown, LinkedinLogo } from '@/components/slab'
import ThemeGlyph from '@/components/ThemeGlyph'
import ContactForm from '@/components/ContactForm'
import { getTheme, toggleTheme, type Theme } from '@/lib/theme'
import { profile } from '@/data/profile'
import { CAPABILITIES } from '@/data/capabilities'
import { mainExperience, hiddenExperience } from '@/data/experience'
import { CERTIFICATIONS } from '@/data/certifications'
import { QUICK_PROJECTS } from '@/data/quick'

/**
 * Quick view - the whole portfolio as one scrolling page, for someone with a
 * minute. Standalone route: no rail, no intro. The full site stays the
 * default; this is the short way through it.
 */
export default function Quick() {
  const [theme, setTheme] = useState<Theme>('light')
  useEffect(() => setTheme(getTheme()), [])
  const linkedin = profile.socials.find((s) => s.label.startsWith('LinkedIn'))
  // Career history: two roles up front, the whole history on request.
  const [allRoles, setAllRoles] = useState(false)
  const expRef = useRef<HTMLElement>(null)
  const toggleRoles = () => {
    const next = !allRoles
    setAllRoles(next)
    // Collapsing from far down the list would strand the reader; bring the heading back.
    if (!next && expRef.current && expRef.current.getBoundingClientRect().top < 0) {
      expRef.current.scrollIntoView({ block: 'start' })
    }
  }
  const roles = allRoles ? [...mainExperience, ...hiddenExperience] : mainExperience

  return (
    <div className="quick" id="top">
      <header className="quick__bar">
        <a href="#top" className="quick__brand">{profile.name}</a>
        <nav className="quick__nav" aria-label="On this page">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#credentials">Credentials</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="quick__bar-end">
          <Link to="/" className="quick__full">
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            Full portfolio
          </Link>
          <button
            type="button"
            className="quick__theme"
            onClick={(e) => setTheme(toggleTheme(e.currentTarget))}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <ThemeGlyph theme={theme} size={19} />
          </button>
        </div>
      </header>

      <main className="quick__main">
        <section className="quick__hero" aria-labelledby="q-title">
          <div className="quick__hero-copy">
            <span className="quick__eyebrow">{profile.role} &middot; {profile.location}</span>
            <h1 className="quick__title" id="q-title">
              <span>{profile.displayName.line1}</span> <span>{profile.displayName.line2}</span>
            </h1>
            <p className="quick__lede">{profile.hero.body}</p>
            <div className="quick__cta">
              <a href="#contact" className="quick__btn quick__btn--solid">
                Get in touch
                <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
              </a>
              {linkedin && (
                <a href={linkedin.href} className="quick__btn" target="_blank" rel="noopener noreferrer">
                  <LinkedinLogo size={16} weight="fill" aria-hidden="true" />
                  LinkedIn
                </a>
              )}
            </div>
          </div>
          <img
            className="quick__portrait"
            src={profile.hero.portraitSrc}
            alt={profile.hero.portraitAlt}
            width={320}
            height={320}
            loading="lazy"
            decoding="async"
          />
        </section>

        <section className="quick__sec" aria-labelledby="q-do">
          <h2 className="quick__h" id="q-do">What I do</h2>
          <ul className="quick__do" role="list">
            {CAPABILITIES.map((c) => (
              <li key={c.title} className="quick__card">
                <h3>{c.title}</h3>
                <p>{c.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="quick__sec" id="work" aria-labelledby="q-work">
          <div className="quick__h-row">
            <h2 className="quick__h" id="q-work">Selected work</h2>
            <Link to="/projects" className="quick__more">All projects <ArrowUpRight size={14} weight="bold" aria-hidden="true" /></Link>
          </div>
          <p className="quick__note">Clicking a card takes you to the Projects page of the full site.</p>
          <ul className="quick__work" role="list">
            {QUICK_PROJECTS.map((p) => (
              <li key={p.name}>
                <Link to="/projects" className="quick__card quick__proj">
                  <img src={p.cover} alt="" width={960} height={540} loading="lazy" decoding="async" />
                  <span className="quick__proj-body">
                    <strong>{p.name}</strong>
                    <span>{p.line}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="quick__sec" id="experience" aria-labelledby="q-exp" ref={expRef}>
          <h2 className="quick__h" id="q-exp">Experience</h2>
          <div className="quick__exp">
            {roles.map((e, i) => (
              <article
                key={e.role + e.period}
                className={`quick__card quick__job${i >= mainExperience.length ? ' is-earlier' : ''}`}
              >
                <div className="quick__job-head">
                  <h3>{e.role}</h3>
                  <span>{e.period}</span>
                </div>
                <div className="quick__job-co">{e.company}</div>
                <ul>
                  {(allRoles ? e.bullets : e.bullets?.slice(0, 3))?.map((b, i) => (
                    <li key={i} dangerouslySetInnerHTML={{ __html: b }} />
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <button
            type="button"
            className="quick__expand"
            aria-expanded={allRoles}
            onClick={toggleRoles}
          >
            {allRoles ? 'Show less' : 'Show full career history'}
            <CaretDown size={14} weight="bold" aria-hidden="true" />
          </button>
        </section>

        <section className="quick__sec" id="credentials" aria-labelledby="q-cred">
          <h2 className="quick__h" id="q-cred">Credentials</h2>
          <ul className="quick__certs" role="list">
            {CERTIFICATIONS.map((c) => (
              <li key={c.name} className="quick__card">
                <strong>{c.name}</strong>
                <span>{c.issuer}</span>
                <em>{c.issued}</em>
              </li>
            ))}
          </ul>
        </section>

        <section className="quick__sec quick__contact" id="contact" aria-labelledby="q-contact">
          <div className="quick__contact-copy">
            <h2 className="quick__h" id="q-contact">Tell me what's wrong. I'll ask the rest.</h2>
            <p>If something's breaking your day, let's talk about it. The right solution starts with the right questions.</p>
          </div>
          <div className="cgrid__panel quick__panel">
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="quick__foot">
        <span>&copy; {new Date().getFullYear()} {profile.name}</span>
        <span>
          <Link to="/privacy">Privacy</Link> &middot; <Link to="/terms">Terms</Link>
        </span>
      </footer>
    </div>
  )
}
