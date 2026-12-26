import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { services } from '../data'
import { useDocumentTitle } from '../hooks'
import { CTASection, PageHero, Reveal } from '../components/UI'
import { PropertyImage } from '../components/PropertyImage'

export default function ServicesPage() {
  useDocumentTitle('Advisory Services')

  return (
    <main className="page-main">
      <PageHero
        eyebrow="OUR SERVICES"
        title={
          <>
            Good guidance <em>makes a difference.</em>
          </>
        }
        copy="Thoughtful residential and commercial property support — from your first shortlist and consultation through selling, leasing, and site visits."
        compact
      />

      <section className="section-block">
        <div className="container">
          <div className="services-grid">
            {services.map((s, idx) => (
              <Reveal key={s.slug} delay={(idx % 2) * 0.08}>
                <Link className="service-card" to={`/services/${s.slug}`}>
                  <div className="service-card-media">
                    <PropertyImage src={s.image} alt={s.title} aspectRatio="16 / 10" />
                    <span className="service-card-num">0{idx + 1}</span>
                  </div>
                  <div className="service-card-body">
                    <span className="eyebrow">{s.eyebrow}</span>
                    <h2>{s.title}</h2>
                    <p>{s.description}</p>
                    <span className="under-link">
                      Explore service <ArrowUpRight size={15} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </main>
  )
}
