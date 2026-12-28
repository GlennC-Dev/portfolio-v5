export type QA = { q: string; a: string }

/**
 * The questions people ask before they email. One list, used by the FAQ
 * accordion on the Contact view (and the legacy long-scroll FAQ section).
 * Five questions, two or three sentences each: the accordion sits in a
 * fixed panel and more than that pushes the email row off the plate.
 */
export const FAQS: QA[] = [
  {
    q: 'What do you do?',
    a: "I find what's actually broken in a process, map it, build the fix, and automate it where it's worth it. Mostly reporting, dashboards and workflow automation.",
  },
  {
    q: 'How fast can you start?',
    a: "ASAP is rarely realistic, so we book a call and set a proper timeline. If it's truly urgent, that call will show it.",
  },
  {
    q: 'How much do you charge?',
    a: "Depends on scope. I quote after one call, so the price isn't a guess.",
  },
  {
    q: 'Are you open to full-time roles?',
    a: "Yes, for the right team. If the role is data, reporting or automation, write to me. I'm in Manila (GMT+8).",
  },
  {
    q: 'What happens after I write?',
    a: "I reply within 24-48 hours. If it looks like a fit, we book a call, then I send a scope and a price before any work starts.",
  },
]
