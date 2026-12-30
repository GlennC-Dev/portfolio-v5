import { ArrowLeft } from '@/components/slab'
import { Link, useNavigate } from 'react-router-dom'

/** Privacy Policy. Facts match the code: the contact form posts to a Google
 *  Form (lib/contact.ts); the browser keeps only theme, accessibility prefs
 *  and two session flags; no cookies, ads or analytics. Update this text if
 *  any of that changes. */
export default function Privacy() {
  const navigate = useNavigate()

  return (
    <main className="legal-page" aria-label="Privacy Policy">
      <div className="legal-page__card">
        <button
          className="legal-page__back"
          onClick={() => navigate('/')}
          aria-label="Back to home"
        >
          <ArrowLeft weight="bold" size={15} aria-hidden="true" />
          Back to home
        </button>

        <h1 className="legal-page__title">Privacy Policy</h1>
        <p className="legal-page__updated">Last updated: December 30, 2026</p>

        <div className="legal-page__body">
          <h2>Who this covers</h2>
          <p>
            This site is run by Glenn Charifa, an independent reports and automation specialist based in Manila, Philippines. This policy covers this site and its contact form, and nothing else.
          </p>

          <h2>What is collected</h2>
          <p>
            Only what you type into the contact form: your name, your email address and your message. Nothing is collected just for visiting. There are no accounts, no cookies, no ads and no analytics or tracking tools on this site.
          </p>
          <p>
            Your browser remembers a few small settings on your own device so the site works the way you left it: your light or dark choice, your accessibility settings, and two short-lived flags (that you have seen the intro, and a device speed check). After you send a message, your browser also notes the time, so a second message cannot go out within 30 seconds. None of this is sent to me.
          </p>

          <h2>How it is used</h2>
          <p>
            I use your message to reply to you and to scope any work we discuss. Nothing else. I do not sell your details, share them for marketing, or add you to a mailing list.
          </p>
          <p>
            The form sends your message to a Google Form, which saves it in a Google Sheet that only I can open. Google also delivers the emails: one to me with your message, and one to you confirming it arrived. So Google handles your data on my behalf, under its own privacy policy. Like any website, my hosting provider may keep standard server logs, such as IP addresses, for security and troubleshooting.
          </p>

          <h2>How long it is kept</h2>
          <p>
            Messages are kept for as long as we are in touch, and afterwards for my own records of who wrote and when. You can ask me to delete your message and your details at any time, and I will remove them from the Sheet and from my email. You can also ask what I hold about you, or to correct it. Write to me through the contact form.
          </p>
          <p>
            Under the Philippine Data Privacy Act of 2012 you have the right to access, correct and erase your personal data, and to object to how it is used. I will answer requests within a reasonable time.
          </p>

          <h2>Contact</h2>
          <p>
            Questions or requests about this policy: use the <Link to="/contact">contact form</Link>. If I change this policy, the date at the top changes with it.
          </p>
        </div>
      </div>
    </main>
  )
}
