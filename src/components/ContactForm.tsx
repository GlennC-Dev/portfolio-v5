import { useRef, useState, type FormEvent } from 'react'
import { PaperPlaneTilt, CheckCircle, WarningCircle, ArrowUpRight } from '@/components/slab'
import { readLead, submitLead, SubmitError, MAX_NAME, MAX_EMAIL, MAX_MESSAGE, type FieldErrors, type SubmitResult } from '@/lib/contact'

/**
 * ContactForm - the form itself (and its sent state), shared by the Contact
 * page and the Quick view. Submission goes through lib/contact.ts, the one
 * place a form backend gets wired.
 */

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; note: string } | { kind: 'sent'; via: SubmitResult['via'] }

/* The plane takes this long to leave the button. The sent state waits for it
   even when the submit itself is instant, so the send is something you see
   happen rather than a panel that blinks. */
const FLIGHT_MS = 650

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  // Bumped on every failed submit so the shake replays even if the same
  // error is already showing.
  const [shake, setShake] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const shownAt = useRef(Date.now())
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status.kind === 'sending') return
    const read = readLead(new FormData(e.currentTarget), Date.now() - shownAt.current)
    if ('errors' in read) {
      setFieldErrors(read.errors)
      setStatus({ kind: 'error', note: 'Check the highlighted fields.' })
      setShake((n) => n + 1)
      return
    }
    const lead = read.lead
    setFieldErrors({})
    setStatus({ kind: 'sending' })
    try {
      const [result] = await Promise.all([submitLead(lead), wait(FLIGHT_MS)])
      setStatus({ kind: 'sent', via: result.via })
    } catch (err) {
      const note = err instanceof SubmitError ? err.message : 'That did not go through. Try again, or message me on LinkedIn.'
      setStatus({ kind: 'error', note })
      setShake((n) => n + 1)
    }
  }

  const busy = status.kind === 'sending'

  return (
    <>
      {status.kind === 'sent' ? (
        <div className="cgrid__done" role="status">
          <span className="cgrid__done-mark" aria-hidden="true">
            <CheckCircle size={30} weight="fill" />
          </span>
          <h2 className="cgrid__done-title">
            {status.via === 'form' ? 'Got it.' : 'Your mail app has it.'}
          </h2>
          <p className="cgrid__done-body">
            {status.via === 'form'
              ? 'It is in my inbox and on my phone. You will hear back within 24-48 hours.'
              : 'The message is laid out and addressed. Press send there and you will hear back within 24-48 hours.'}
          </p>
          <button type="button" className="cgrid__again" onClick={() => setStatus({ kind: 'idle' })}>
            Write another
          </button>
        </div>
      ) : (
        <form className={`cgrid__form${busy ? ' is-sending' : ''}`} onSubmit={onSubmit} noValidate>
          {/* Honeypot. Hidden from people and assistive tech; a script that
              fills every field trips it and the backend can drop the
              post. autoComplete off so a browser never fills it either. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="cgrid__trap"
          />
          <label className="cgrid__field">
            <span className="cgrid__label">Your Name</span>
            <input type="text" name="name" autoComplete="name" maxLength={MAX_NAME} placeholder="Your name" aria-invalid={!!fieldErrors.name} />
            {fieldErrors.name && <span className="cgrid__fielderr" role="alert">{fieldErrors.name}</span>}
          </label>

          <label className="cgrid__field">
            <span className="cgrid__label">Email</span>
            <input type="email" name="email" autoComplete="email" maxLength={MAX_EMAIL} placeholder="you@yourbusiness.com" aria-invalid={!!fieldErrors.email} />
            {fieldErrors.email && <span className="cgrid__fielderr" role="alert">{fieldErrors.email}</span>}
          </label>

          <label className="cgrid__field cgrid__field--grow">
            <span className="cgrid__label">Tell Me More About Your Business</span>
            <textarea
              name="message"
              maxLength={MAX_MESSAGE}
              placeholder="What is the bottleneck? Where do leads stop? What are you running it on?"
              aria-invalid={!!fieldErrors.message}
            />
            {fieldErrors.message && <span className="cgrid__fielderr" role="alert">{fieldErrors.message}</span>}
          </label>

          <div className="cgrid__actions">
            <button
              key={shake}
              type="submit"
              className={`cgrid__submit${busy ? ' is-sending' : ''}${status.kind === 'error' ? ' is-shaking' : ''}`}
              disabled={busy}
            >
              <span className="cgrid__submit-plane" aria-hidden="true">
                <PaperPlaneTilt size={17} weight="fill" />
              </span>
              <span className="cgrid__submit-label">{busy ? 'Sending' : 'Submit'}</span>
              <ArrowUpRight className="cgrid__submit-arrow" size={15} weight="bold" aria-hidden="true" />
            </button>
            {status.kind === 'error' ? (
              <span className="cgrid__status" role="alert">
                <WarningCircle size={16} weight="fill" aria-hidden="true" />
                {status.note}
              </span>
            ) : (
              <span className="cgrid__hint">Replies within 24-48 hours. No newsletters here.</span>
            )}
          </div>
        </form>
      )}
    </>
  )
}
