import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react'
import { services } from '../data'
import { useDocumentTitle } from '../hooks'
import { CTASection, FAQ, Reveal, SectionHead } from '../components/UI'
import { PropertyImage } from '../components/PropertyImage'
import NotFoundPage from './NotFoundPage'

export default function ServiceDetailPage() {
  const { slug } = useParams()
  const s = services.find(x => x.slug === slug)
  useDocumentTitle(s ? s.title : 'Service Not Found')

  if (!s) return <NotFoundPage />

  const otherServices = services.filter(x => x.slug !== s.slug).slice(0, 3)

  return (
    <main className="page-main">
      {/* Dark Photographic Hero */}
      <section className="service-detail-hero">
        <div className="service-detail-bg" aria-hidden="true">
          <img src={s.image} alt="" />
        </div>
        <div className="service-detail-scrim" aria-hidden="true" />
        <div className="container service-detail-hero-inner">
          <Link to="/services" className="back-link-light">
            <ArrowLeft size={15} /> All services
          </Link>
          <span className="eyebrow eyebrow-light">
            <i className="eyebrow-rule" aria-hidden="true" />
            {s.eyebrow}
          </span>
          <h1>{s.title}</h1>
          <p>{s.description}</p>
          <div className="hero-actions">
            <Link className="btn btn-light" to="/contact">
              Discuss your requirements <ArrowUpRight size={16} />
            </Link>
            <Link className="hero-text-link" to="/properties">
              <span>View current listings</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Overview & Deliverables */}
      <section className="section-block">
        <div className="container service-overview-grid">
          <Reveal>
            <span className="eyebrow">
              <i className="eyebrow-rule" aria-hidden="true" />
              HOW WE ASSIST
            </span>
            <h2>
              <em>{s.details}</em>
            </h2>
            <p className="editorial-body">{s.longDescription}</p>
            <Link className="btn btn-dark" to="/contact">
              Start a conversation <ArrowUpRight size={16} />
            </Link>
          </Reveal>

          <Reveal className="deliverables-card" delay={0.1}>
            <span className="eyebrow">WHAT’S INCLUDED</span>
            <h3>Key focus areas</h3>
            <ul>
              {s.deliverables.map(item => (
                <li key={item}>
                  <Check size={16} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Process Steps */}
      <section className="section-block section-ivory-alt">
        <div className="container">
          <SectionHead
            eyebrow="OUR APPROACH"
            title={
              <>
                A clear, <em>four-step flow.</em>
              </>
            }
          />
          <div className="process-grid">
            {s.steps.map(step => (
              <Reveal className="process-card" key={step.num}>
                <span className="process-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-block">
        <div className="container faq-layout">
          <SectionHead
            eyebrow="GOOD TO KNOW"
            title={
              <>
                Common <em>questions.</em>
              </>
            }
            copy="A few practical details before we begin."
          />
          <FAQ items={s.faqs} />
        </div>
      </section>

      {/* Related Services */}
      <section className="section-block section-ivory-alt">
        <div className="container">
          <SectionHead
            eyebrow="EXPLORE MORE"
            title={
              <>
                Other ways we <em>can help.</em>
              </>
            }
          />
          <div className="property-grid grid-3">
            {otherServices.map(item => (
              <Link to={`/services/${item.slug}`} className="mini-service-card" key={item.slug}>
                <PropertyImage src={item.image} alt={item.title} aspectRatio="16 / 10" />
                <div className="mini-service-body">
                  <span>{item.eyebrow}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </main>
  )
}
