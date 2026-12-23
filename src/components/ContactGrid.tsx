import { useState } from 'react'
import { CaretDown } from '@/components/slab'
import ContactForm from '@/components/ContactForm'
import { FAQS } from '@/data/faqs'
import { profile } from '@/data/profile'

/**
 * ContactGrid - the Contact view as a fixed viewport.
 *
 * One glass sheet, two columns: the questions people ask before they write
 * on the left, on a dark plate (one open at a time, the list scrolls), and
 * the form itself on the right. Sized to the panel, so
 * nothing here scrolls; the message box takes whatever height is left.
 *
 * Submission goes through lib/contact.ts, which is the one place a form
 * backend gets wired. Until it is, the same call opens the visitor's mail
 * client with the message laid out, and the success copy says so.
 */

export default function ContactGrid() {
  // One question open at a time so the plate never grows past the form.
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <section className="pgrid cgrid" aria-labelledby="contact-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">FAQs / Contact</span>
        <h1 className="pgrid__title" id="contact-title">
          Tell me what's wrong. I'll ask the rest.
        </h1>
        <p className="pgrid__lede">
          If something's breaking your day, let's talk about it. The right solution starts
          with the right questions.
        </p>
      </header>

      <div className="home__glass cgrid__glass">
        {/* Left: the dark plate. What happens after you press send. */}
        <aside className="cgrid__aside" aria-labelledby="contact-faq">
          <div className="cgrid__aside-head">
            <span className="cgrid__eyebrow">FAQs</span>
            <h2 className="cgrid__aside-title" id="contact-faq">
              Quick answers.
              <br />
              <span>Still have one? Write below.</span>
            </h2>
          </div>

          <ul className="cgrid__faqs" role="list">
            {FAQS.map((f, i) => {
              const isOpen = openFaq === i
              return (
                <li key={f.q} className={`cgrid__faq${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="cgrid__faq-q"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`cfaq-${i}`}
                  >
                    <span className="cgrid__step-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="cgrid__faq-text">{f.q}</span>
                    <CaretDown size={14} weight="bold" className="cgrid__faq-caret" aria-hidden="true" />
                  </button>
                  <div className="cgrid__faq-a" id={`cfaq-${i}`} hidden={!isOpen}>
                    <p>{f.a}</p>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="cgrid__direct">
            <ul className="cgrid__socials" role="list">
              {profile.socials.map((s) => (
                <li key={s.label}>
                  <a className="cgrid__social" href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <img src={s.iconPath} alt="" loading="lazy" decoding="async" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Right: the form. */}
        <div className="cgrid__panel">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
