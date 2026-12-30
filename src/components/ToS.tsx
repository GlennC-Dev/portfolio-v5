import { ArrowLeft } from '@/components/slab'
import { Link, useNavigate } from 'react-router-dom'

/** Terms of Service: short and plain on purpose. Not legal advice; have it
 *  reviewed before relying on it for a paid engagement. */
export default function ToS() {
  const navigate = useNavigate()

  return (
    <main className="legal-page" aria-label="Terms of Service">
      <div className="legal-page__card">
        <button
          className="legal-page__back"
          onClick={() => navigate('/')}
          aria-label="Back to home"
        >
          <ArrowLeft weight="bold" size={15} aria-hidden="true" />
          Back to home
        </button>

        <h1 className="legal-page__title">Terms of Service</h1>
        <p className="legal-page__updated">Last updated: December 30, 2026</p>

        <div className="legal-page__body">
          <h2>Using this site</h2>
          <p>
            This site is a portfolio. You are welcome to browse it, read it and share a link to it. Please do not copy it wholesale, scrape it, or use the contact form to send spam or anything unlawful. I may change or remove parts of the site at any time.
          </p>
          <p>
            Screenshots, dashboards and case studies show the kind of work I do. They are illustrations: where they come from real work, names and figures are masked or replaced, and they are not meant to be exact records of any client or employer.
          </p>

          <h2>Work and payment</h2>
          <p>
            Nothing on this site is an offer or a contract. Writing to me does not commit either of us to anything. If it looks like a fit, we talk, and I then send a written scope and price. Work starts only after you agree to that scope in writing. Payment terms, timelines and what you receive are set out in that scope, and they are what applies to the project.
          </p>

          <h2>Ownership</h2>
          <p>
            The content of this site, including the text, design, code, diagrams and case studies, belongs to Glenn Charifa unless a page says otherwise. Names, logos and trademarks of other companies belong to them. Who owns the finished work from a paid project is agreed in the written scope for that project.
          </p>

          <h2>Liability</h2>
          <p>
            This site and what is on it are provided as they are. I take care to keep it accurate, but I do not promise that it is complete, current or always available, and I am not liable for losses that come from relying on it or from links to other sites. Nothing here limits any right you have by law. The terms of any paid project, including its own limits of liability, are those in the written scope. These terms are governed by the laws of the Philippines.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms: use the <Link to="/contact">contact form</Link>.
          </p>
        </div>
      </div>
    </main>
  )
}
