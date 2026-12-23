import type { CSSProperties } from 'react'
import { MagnifyingGlass, TreeStructure, Wrench, Lightning, CheckCircle } from '@/components/slab'
import type { Icon } from '@/components/slab'
import ExperienceTimeline from '@/components/ExperienceTimeline'
import { CAPABILITIES } from '@/data/capabilities'
import { CERTIFICATIONS } from '@/data/certifications'

/**
 * ServicesGrid - the Services view on one glass sheet.
 *
 * Three bands, top to bottom: your three-step method (on a dark plate so it
 * is the first thing the eye lands on), the five services as cards that carry
 * the marks of what each one is built with, and the work history
 * timeline below. Same object language as Home and
 * Projects: the glass, the bento card, plated marks, orange for the index
 * and the accent.
 *
 * Every string below is a PLACEHOLDER. Replace it, or hand this file to your
 * AI assistant and tell it what to put in each spot.
 */

/* ---------- The method ---------- */

type Stage = {
  index: string
  label: string
  body: string
  Icon: Icon
  chips: string[]
}

const STAGES: Stage[] = [
  {
    index: '01',
    label: 'Probe',
    body: "Understand the actual problem — the real one. Requirements don't always say what they mean. Get to the root cause.",
    Icon: MagnifyingGlass,
    chips: ['Requirements', 'Stakeholder Interviews'],
  },
  {
    index: '02',
    label: 'Map',
    body: "Lay the whole process out before touching a tool. Every step, every handoff, every place it can break, and every fork it can take.",
    Icon: TreeStructure,
    chips: ['Process Mapping', 'Data Flow'],
  },
  {
    index: '03',
    label: 'Build',
    body: 'Design the system that solves it, and the problems that stem from it.',
    Icon: Wrench,
    chips: ['Systems Design', 'Maintainability'],
  },
  {
    index: '04',
    label: 'Automate',
    body: "Make it run itself and eliminate manual effort, or at least reduce it. Changing specs is the enemy of autonomy, so touches remain part of maintenance.",
    Icon: Lightning,
    chips: ['Scripting', 'Triggers'],
  },
]

/* ---------- The services ---------- */

/* ---------- The page ---------- */

export default function ServicesGrid() {
  return (
    <section className="pgrid sgrid" aria-labelledby="services-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">Skills &amp; Experience</span>
        <h1 className="pgrid__title" id="services-title">
          What I bring. <em>How</em> I&apos;ve applied it.
        </h1>
        <p className="pgrid__lede">
          Backed by years of actually being the one who had to fix things by hand.
        </p>
      </header>

      <div className="home__glass sgrid__glass">
        {/* One dark plate, the headline on the left, the three stages wired
            in order on the right with a signal running them. */}
        <div className="sgrid__method" aria-labelledby="method-title">
          <div className="sgrid__method-copy">
            <span className="sgrid__method-eyebrow">The Approach</span>
            <h2 className="sgrid__method-title" id="method-title">
              Probe. Map. Build. Automate.
            </h2>
            <p className="sgrid__method-sub">
              A well-built system solves one problem — everything else stems from getting that one right.
            </p>
          </div>

          <ol className="sgrid__stages" role="list">
            {STAGES.map((s, i) => {
              const StageIcon = s.Icon
              return (
                <li key={s.index} className="sgrid__stage" style={{ '--i': i } as CSSProperties}>
                  <span className="sgrid__stage-ghost" aria-hidden="true">{s.index}</span>
                  <span className="sgrid__stage-icon" aria-hidden="true">
                    <StageIcon size={22} weight="duotone" />
                  </span>
                  <h3 className="sgrid__stage-label">{s.label}.</h3>
                  <p className="sgrid__stage-body">{s.body}</p>
                  <ul className="sgrid__stage-chips" role="list" aria-label={`${s.label} touches`}>
                    {s.chips.map((c) => (
                      <li key={c} className="sgrid__stage-chip">{c}</li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ol>
        </div>

        {/* Five cards, each carrying the marks of what it is built with. */}
        <div className="sgrid__offers">
          <div className="sgrid__offers-head">
            <h2 className="sgrid__offers-title">What I can do for you.</h2>
            <p className="sgrid__offers-sub">Pick one, stack a few, or leave it to me.</p>
          </div>
          <ul className="bento sgrid__services" role="list">
            {CAPABILITIES.map((s) => (
              <li key={s.title} className="bento__card sgrid__service">
                <span className="bento__head">
                  <span className="sgrid__service-top">
                    <span className="sgrid__service-index" aria-hidden="true">{s.index} / 04</span>
                  </span>
                  <span className="bento__title">{s.title}</span>
                  <span className="bento__desc">{s.description}</span>
                </span>
                <span className="sgrid__chip" aria-hidden="true">{s.chip}</span>
                <ul className="sgrid__bullets" role="list">
                  {s.bullets.map((b) => (
                    <li key={b} className="sgrid__bullet">
                      <CheckCircle size={15} weight="duotone" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        {/* Credentials: the degree, three on the Lean Six Sigma path, then two Programiz. */}
        <div id="certifications" className="sgrid__offers sgrid__certs-wrap">
          <div className="sgrid__offers-head">
            <h2 className="sgrid__offers-title">Backed by credentials.</h2>
            <p className="sgrid__offers-sub">Issued, dated, and on record.</p>
          </div>
          <ul className="bento sgrid__certs" role="list">
            {CERTIFICATIONS.map((c, i) => (
              <li key={c.name} className="bento__card sgrid__cert">
                <span className="bento__head">
                  <span className="sgrid__service-top">
                    <span className="sgrid__service-index" aria-hidden="true">
                      0{i + 1} / 0{CERTIFICATIONS.length}
                    </span>
                  </span>
                  <span className="bento__title">{c.name}</span>
                  <span className="bento__desc">{c.issuer}</span>
                </span>
                <span className="sgrid__chip">{c.issued}</span>
                <span className="sgrid__cert-id">
                  <span className="sgrid__cert-id-label">{c.credentialId ? 'Credential ID' : c.note?.label}</span>
                  <span className="sgrid__cert-id-value">{c.credentialId ?? c.note?.value}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* The work history, in place of the old live-automation demo. */}
        <ExperienceTimeline />
      </div>
    </section>
  )
}
