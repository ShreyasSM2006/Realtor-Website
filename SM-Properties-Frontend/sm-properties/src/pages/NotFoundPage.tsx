import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useDocumentTitle } from '../hooks'

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found')
  return (
    <main className="page-main not-found-page">
      <div className="container not-found-inner">
        <span className="eyebrow">
          <i className="eyebrow-rule" aria-hidden="true" />
          404 · PAGE NOT FOUND
          <i className="eyebrow-rule" aria-hidden="true" />
        </span>
        <h1>
          This page seems <em>to have moved.</em>
        </h1>
        <p>
          The address you visited may no longer exist. Return to the homepage or explore our active Thane property collection.
        </p>
        <div className="cta-strip-actions">
          <Link className="btn btn-dark" to="/">
            Back to homepage <ArrowUpRight size={16} />
          </Link>
          <Link className="btn btn-outline-dark" to="/properties">
            Explore properties
          </Link>
        </div>
      </div>
    </main>
  )
}
