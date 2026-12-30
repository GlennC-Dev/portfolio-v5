/**
 * Contact submission.
 *
 * The form posts to a Google Form (FORM_URL below). Its linked Sheet runs an
 * Apps Script onFormSubmit that re-checks the fields and emails the owner.
 * The browser cannot read Google's answer (cross-origin), so success means
 * "sent", not "confirmed". Everything a browser can catch is caught here
 * first: field errors, short messages, bots, double sends, offline, timeout.
 *
 * With FORM_URL empty the visitor's mail client opens instead (RECIPIENT).
 */

/** The Form's /formResponse URL and its field ids (from the pre-filled link).
 *  These are public identifiers, not secrets. Re-check them if the Form's
 *  questions are ever deleted or re-created. */
export const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSf_ch_WTOTgY0tgwxkTwn-13J6pF8NM3ffFeJGOdjNV_svNIw/formResponse'
const FORM_FIELDS = {
  name: 'entry.1462382948',
  email: 'entry.1116187706',
  message: 'entry.1632985929',
} as const
/** Only used by the mail-client fallback below; never shown on a page. */
export const RECIPIENT = 'glenn.charifa@gmail.com'

export const MAX_NAME = 80
export const MAX_EMAIL = 254
export const MAX_MESSAGE = 5000
export const MIN_MESSAGE = 10
const MIN_FILL_MS = 2000
const COOLDOWN_MS = 30_000
const TIMEOUT_MS = 10_000
const COOLDOWN_KEY = 'contact-last-sent'

// Built from \u escapes so the source stays pure ASCII.
// Control chars U+0000-U+001F and U+007F; when newlines are allowed, tab,
// LF and CR survive. Zero-width and bidi marks always go.
const CTRL_NO_NL = new RegExp('[\\u0000-\\u001F\\u007F]', 'g')
const CTRL_KEEP_NL = new RegExp('[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]', 'g')
const ZERO_WIDTH = new RegExp('[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]', 'g')

export function sanitize(input: string, allowNewlines = false): string {
  const controls = allowNewlines ? CTRL_KEEP_NL : CTRL_NO_NL
  return input.replace(controls, '').replace(ZERO_WIDTH, '')
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type Lead = {
  name: string
  email: string
  message: string
  /** Honeypot. Empty for a person. */
  website: string
  /** Milliseconds between the form appearing and Send. */
  fillMs: number
}

export type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>

export type SubmitResult = { via: 'form' } | { via: 'mailto' }

/** Read, trim, cap and sanitise the fields. Returns the lead, or an error per
 *  field that is missing or wrong. */
export function readLead(data: FormData, fillMs: number): { lead: Lead } | { errors: FieldErrors } {
  const name = sanitize(String(data.get('name') ?? '').trim()).slice(0, MAX_NAME)
  const email = sanitize(String(data.get('email') ?? '').trim()).slice(0, MAX_EMAIL)
  const message = sanitize(String(data.get('message') ?? '').trim(), true).slice(0, MAX_MESSAGE)
  const errors: FieldErrors = {}
  if (!name) errors.name = 'Add your name.'
  if (!email) errors.email = 'Add your email.'
  else if (!EMAIL_RE.test(email)) errors.email = 'That email does not look right.'
  if (!message) errors.message = 'Add a short note.'
  else if (message.length < MIN_MESSAGE) errors.message = `A little more, please (${MIN_MESSAGE} characters at least).`
  if (Object.keys(errors).length) return { errors }
  return { lead: { name, email, message, website: String(data.get('website') ?? ''), fillMs } }
}

export class SubmitError extends Error {}

function lastSent(): number {
  try { return Number(sessionStorage.getItem(COOLDOWN_KEY)) || 0 } catch { return 0 }
}

export async function submitLead(lead: Lead): Promise<SubmitResult> {
  // Bots: a filled honeypot, or a form "filled" faster than a person can.
  // Answer as if it worked and send nothing, so they learn nothing.
  if (lead.website || lead.fillMs < MIN_FILL_MS) return { via: 'form' }

  if (Date.now() - lastSent() < COOLDOWN_MS) {
    throw new SubmitError('You just sent one. Give it a moment before sending another.')
  }

  if (FORM_URL) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new SubmitError('You look offline. Check your connection and try again.')
    }
    const body = new URLSearchParams({
      [FORM_FIELDS.name]: lead.name,
      [FORM_FIELDS.email]: lead.email,
      [FORM_FIELDS.message]: lead.message,
    })
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    try {
      // no-cors: Google sends no CORS headers, so the answer is opaque. A
      // resolved fetch means the request left; a throw means it did not.
      await fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body, signal: ctrl.signal })
    } catch (err) {
      if (ctrl.signal.aborted) throw new SubmitError('That took too long. Try again, or message me on LinkedIn.')
      throw err
    } finally {
      clearTimeout(timer)
    }
    try { sessionStorage.setItem(COOLDOWN_KEY, String(Date.now())) } catch { /* private mode */ }
    return { via: 'form' }
  }

  const subject = `Project inquiry from ${lead.name}`
  const mail = [`Name: ${lead.name}`, `Email: ${lead.email}`, '', lead.message].join('\n')
  // encodeURIComponent on every value blocks header injection (CR/LF) and
  // parameter smuggling via & or ?.
  window.location.href = `mailto:${encodeURIComponent(RECIPIENT)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mail)}`
  return { via: 'mailto' }
}
