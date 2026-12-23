/* UNUSED-MARK (Dec 23): the printable resume page. Kept aside, not linked from anywhere (reachable only at /resume). Glenn's own resume is the one in use; repurpose this for the quick view or delete. Find all with: grep -rn "UNUSED-MARK" src */
import { Link } from 'react-router-dom'
import { ArrowLeft, Printer, LinkedinLogo } from '@/components/slab'
import { profile } from '@/data/profile'
import { mainExperience, hiddenExperience } from '@/data/experience'
import { CERTIFICATIONS } from '@/data/certifications'
import { RESUME_PROJECTS, RESUME_SKILLS } from '@/data/resume'

/**
 * Resume - the one-page version of the portfolio. Standalone route: no rail,
 * no intro. Prints to a single page (see resume.css).
 */
export default function Resume() {
  const degree = CERTIFICATIONS.filter((c) => c.kind === 'degree')
  const certs = CERTIFICATIONS.filter((c) => c.kind !== 'degree')
  const linkedin = profile.socials.find((s) => s.label.startsWith('LinkedIn'))

  return (
    <main className="resume" aria-label="Resume">
      <div className="resume__actions">
        <Link to="/" className="resume__btn">
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          Full portfolio
        </Link>
        <button type="button" className="resume__btn" onClick={() => window.print()}>
          <Printer size={15} weight="bold" aria-hidden="true" />
          Print or save as PDF
        </button>
      </div>

      <article className="resume__page">
        <header className="resume__head">
          <h1 className="resume__name">{profile.name}</h1>
          <p className="resume__role">Reports and Automation Specialist</p>
          <p className="resume__meta">
            <span>{profile.location}</span>
            {linkedin && (
              <a href={linkedin.href} target="_blank" rel="noopener noreferrer">
                <LinkedinLogo size={14} weight="fill" aria-hidden="true" />
                linkedin.com/in/glenn-charifa
              </a>
            )}
          </p>
        </header>

        <p className="resume__summary">{profile.hero.body}</p>

        <section aria-labelledby="r-exp">
          <h2 className="resume__h" id="r-exp">Experience</h2>
          {mainExperience.map((e) => (
            <div key={e.role + e.period} className="resume__job">
              <div className="resume__row">
                <h3>{e.role}</h3>
                <span>{e.period}</span>
              </div>
              <div className="resume__co">{e.company}</div>
              <ul>
                {e.bullets?.map((b, i) => (
                  <li key={i} dangerouslySetInnerHTML={{ __html: b }} />
                ))}
              </ul>
            </div>
          ))}
          {hiddenExperience.map((e) => (
            <div key={e.role + e.period} className="resume__row resume__row--earlier">
              <h3>
                {e.role}, <span className="resume__co-inline">{e.company}</span>
              </h3>
              <span>{e.period}</span>
            </div>
          ))}
        </section>

        <section aria-labelledby="r-proj">
          <h2 className="resume__h" id="r-proj">Selected projects</h2>
          <ul className="resume__proj">
            {RESUME_PROJECTS.map((p) => (
              <li key={p.name}>
                <strong>{p.name}.</strong> {p.line}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="r-skills">
          <h2 className="resume__h" id="r-skills">Skills</h2>
          <dl className="resume__skills">
            {RESUME_SKILLS.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="r-edu">
          <h2 className="resume__h" id="r-edu">Education and credentials</h2>
          {degree.map((d) => (
            <div key={d.name} className="resume__row">
              <h3>
                {d.name}, Major in {d.note?.value}, <span className="resume__co-inline">{d.issuer}</span>
              </h3>
              <span>{d.issued}</span>
            </div>
          ))}
          {certs.map((c) => (
            <div key={c.name} className="resume__row resume__row--cert">
              <h3>
                {c.name}, <span className="resume__co-inline">{c.issuer}</span>
              </h3>
              <span>{c.issued}</span>
            </div>
          ))}
        </section>
      </article>
    </main>
  )
}
