import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { clientData } from '../config'
import { editorialImages, filterLocations } from '../data'
import { publicService, type ApiLocation } from '../services/publicService'
import { useDocumentTitle } from '../hooks'
import { CTASection, PageHero, Reveal, SectionHead } from '../components/UI'
import { PropertyImage } from '../components/PropertyImage'

export default function AboutPage() {
  useDocumentTitle('About SM Properties')
  const [liveLocations, setLiveLocations] = useState<ApiLocation[]>([])

  useEffect(() => {
    publicService.getLocations().then(setLiveLocations).catch(() => undefined)
  }, [])

  return (
    <main className="page-main">
      <PageHero
        eyebrow="ABOUT SM PROPERTIES"
        title={
          <>
            Property is personal. <em>So are we.</em>
          </>
        }
        copy="A responsive, straightforward approach to buying, selling, renting, and evaluating property across Thane."
        compact
      />

      {/* Representative Story Split */}
      <section className="section-block">
        <div className="container about-grid">
          <Reveal className="about-portrait-wrap">
            <PropertyImage
              src={editorialImages.portrait}
              alt="Shreyas Mahajan — SM Properties representative"
              aspectRatio="4 / 5"
              priority
            />
            <div className="portrait-caption">
              <strong>{clientData.business.representative}</strong>
              <span>Representative · SM Properties</span>
            </div>
          </Reveal>

          <Reveal className="about-copy" delay={0.1}>
            <span className="eyebrow">
              <i className="eyebrow-rule" aria-hidden="true" />
              A NOTE FROM THE REPRESENTATIVE
            </span>
            <h2>Shreyas Mahajan</h2>
            <blockquote className="about-quote">
              “The right property decision starts with understanding the person making it.”
            </blockquote>
            <p>
              SM Properties is built around a straightforward belief: real estate conversations should feel clear, personal, and grounded in the details that actually matter. Represented by Shreyas Mahajan, the advisory focuses on helping buyers, sellers, tenants, and business owners navigate opportunities across Thane without unnecessary noise.
            </p>
            <p>
              Whether you are exploring a family apartment, preparing to sell or rent out a home, or looking for commercial space in a connected pocket, our focus is on honest communication, thoughtful shortlisting, and organized coordination at every stage.
            </p>
            <div className="inline-actions">
              <Link className="btn btn-dark" to="/contact">
                Get in touch <ArrowUpRight size={16} />
              </Link>
              <Link className="under-link" to="/properties">
                Browse listings <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Guiding Principles */}
      <section className="section-block section-ivory-alt">
        <div className="container">
          <SectionHead
            eyebrow="WHAT GUIDES US"
            title={
              <>
                Principles that shape <em>every conversation.</em>
              </>
            }
          />
          <div className="values-grid">
            {[
              {
                num: '01',
                title: 'Clarity over clutter',
                copy: 'Direct answers, transparent communication, and focused property shortlists instead of endless irrelevant options.'
              },
              {
                num: '02',
                title: 'People before transactions',
                copy: 'Every move has a real timeline and story behind it. We take time to understand yours before suggesting next steps.'
              },
              {
                num: '03',
                title: 'Local Thane perspective',
                copy: 'A neighbourhood-by-neighbourhood view of liveability, connectivity, and everyday convenience across Thane.'
              }
            ].map(val => (
              <Reveal className="value-card" key={val.num}>
                <span>{val.num}</span>
                <h3>{val.title}</h3>
                <p>{val.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Areas Covered */}
      <section className="section-block">
        <div className="container">
          <SectionHead
            eyebrow="SERVICE AREAS"
            title={
              <>
                Neighbourhoods we <em>actively cover.</em>
              </>
            }
            copy="Explore current residential and commercial opportunities in each Thane locality."
          />
          <div className="areas-chip-grid">
            {filterLocations.map(loc => {
              const live = liveLocations.find(x => x.slug === loc.value)
              const info = clientData.locations.find(x => x.slug === loc.value)
              const count = live?.propertyCount ?? 0
              return (
                <Link
                  key={loc.value}
                  to={`/properties?location=${loc.value}`}
                  className="area-detail-card"
                >
                  <div className="area-detail-top">
                    <MapPin size={17} />
                    <span>{count} {count === 1 ? 'listing' : 'listings'}</span>
                  </div>
                  <h3>{loc.label}</h3>
                  <p>{info?.note}</p>
                  <span className="area-detail-link">
                    View properties <ArrowUpRight size={14} />
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <CTASection />
    </main>
  )
}
