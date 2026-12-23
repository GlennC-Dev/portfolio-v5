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
    a: 'I look into messy pipelines, visualize per the requirements, and automate as needed or if opportunity presents.',
  },
  {
    q: 'How fast can you start?',
    a: "ASAP is rarely realistic, so we book a call and set a proper timeline. If it's truly urgent, that call will show it.",
  },
  {
    q: 'How much do you charge?',
    a: 'Project pricing depends on scope and complexity. Happy to put together a custom quote once we book a call and scope out your goals.',
  },
  {
    q: 'Where are you based?',
    a: "I'm based in Manila, Philippines (GMT+8).",
  },
  {
    q: 'What happens after I write?',
    a: "I'll review your message within 24-48 hours, schedule a quick discovery call to map out your workflow, and send over a clear scope and quote before we kick off.",
  },
]
