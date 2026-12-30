import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Compass,
  Handshake,
  MapPin,
  Search,
  ShieldCheck
} from 'lucide-react'
import { clientData } from '../config'
import { editorialImages, filterLocations, services, testimonials } from '../data'
import type { Property } from '../types'
import { useDocumentTitle } from '../hooks'
import { publicService, type ApiLocation, type PublicSiteSettings } from '../services/publicService'
import { CTASection, PropertyCard, Reveal, SectionHead } from '../components/UI'
import { PropertyImage } from '../components/PropertyImage'

export default function HomePage() {
  useDocumentTitle('Considered Real Estate in Thane')
  const navigate = useNavigate()

  const [listingTab, setListingTab] = useState<'BUY' | 'RENT'>('BUY')
  const [heroLocation, setHeroLocation] = useState('')
  const [heroQuery, setHeroQuery] = useState('')
  const [featuredTab, setFeaturedTab] = useState<'ALL' | 'BUY' | 'RENT'>('ALL')
  const [liveProperties, setLiveProperties] = useState<Property[]>([])
  const [liveLocations, setLiveLocations] = useState<ApiLocation[]>([])
  const [siteSettings, setSiteSettings] = useState<PublicSiteSettings | null>(null)
  const [loadingListings, setLoadingListings] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      publicService.getProperties({ limit: 12 }),
      publicService.getLocations(),
      publicService.getPublicSettings().catch(() => null),
    ])
      .then(([propsRes, locsRes, settingsRes]) => {
        if (!active) return
        setLiveProperties(propsRes.items)
        setLiveLocations(locsRes)
        if (settingsRes) setSiteSettings(settingsRes)
      })
      .catch((err) => {
        console.error('Failed to load homepage data:', err)
      })
      .finally(() => {
        if (active) setLoadingListings(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (listingTab) params.set('listingType', listingTab)
    if (heroLocation) params.set('location', heroLocation)
    if (heroQuery.trim()) params.set('search', heroQuery.trim())
    const qs = params.toString()
    navigate(qs ? `/properties?${qs}` : '/properties')
  }

  const featuredList = liveProperties
    .filter(p => (featuredTab === 'ALL' ? true : p.listingType === featuredTab))
    .slice(0, 6)

  const showFeatured = siteSettings ? siteSettings.showFeaturedProperties : true
  const showTestimonials = siteSettings ? siteSettings.showTestimonials : true

  const categories = [
    {
      title: 'Apartments & Residences',
      meta: '1 to 4 BHK homes',
      to: '/properties?category=Residential&type=Apartment%20%2F%20Flat',
      image: editorialImages.catApartment,
      span: 'cat-wide'
    },
    {
      title: 'Villas & Independent Homes',
      meta: 'Private living',
      to: '/properties?type=Villa%20%2F%20Independent%20House',
      image: editorialImages.catVilla,
      span: ''
    },
    {
      title: 'Commercial Spaces',
      meta: 'Offices & retail',
      to: '/properties?category=Commercial',
      image: editorialImages.catCommercial,
      span: ''
    },
    {
      title: 'Ready to Move',
      meta: 'Immediate possession',
      to: '/properties?possession=Ready%20to%20move',
      image: editorialImages.catReady,
      span: 'cat-wide'
    }
  ]

  const trustHighlights = [
    { icon: MapPin, title: 'Thane Neighbourhood Focus', copy: 'Six key residential & commercial pockets' },
    { icon: Handshake, title: 'Direct Representation', copy: 'Straightforward guidance from Shreyas Mahajan' },
    { icon: Building2, title: 'Residential & Commercial', copy: 'Curated options for buying, selling & renting' },
    { icon: ShieldCheck, title: 'Transparent Process', copy: 'Clear next steps with no sales pressure' }
  ]

  const locationCounts =
    liveLocations.length > 0
      ? liveLocations.map((loc) => ({
          slug: loc.slug,
          label: loc.locality,
          note: loc.description || `${loc.city}, ${loc.state}`,
          count: loc.propertyCount ?? 0,
        }))
      : clientData.locations.map((loc) => ({
          ...loc,
          count: liveProperties.filter((p) => p.locality === loc.slug).length,
        }))

  return (
    <main className="home-page">
      {siteSettings?.maintenanceMode && (
        <div
          style={{
            background: '#24231f',
            color: '#f4f0e8',
            textAlign: 'center',
            padding: '10px 16px',
            fontSize: '13px',
            marginTop: '78px',
          }}
        >
          Scheduled maintenance is in progress. Direct enquiries and WhatsApp remain available.
        </div>
      )}
      {/* 1. Editorial Hero + Integrated Quick Search */}
      <section className="hero" id="top">
        <motion.div
          className="hero-bg"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundImage: `url(${clientData.hero.image})` }}
          aria-hidden="true"
        />
        <div className="hero-shade" aria-hidden="true" />

        <div className="container hero-inner">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="eyebrow eyebrow-light">
              <i className="eyebrow-rule" aria-hidden="true" />
              {clientData.hero.eyebrow}
            </span>
            <h1>
              <span>{clientData.hero.titleLine1}</span>
              <em>{clientData.hero.titleLine2}</em>
            </h1>
            <p>{clientData.hero.description}</p>
            <div className="hero-actions">
              <Link className="btn btn-light" to="/properties">
                Explore properties <ArrowUpRight size={16} />
              </Link>
              <Link className="hero-text-link" to="/list-your-property">
                <span>List your property</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>

          {/* Integrated Discovery Search Bar */}
          <motion.form
            className="hero-search"
            onSubmit={handleHeroSearch}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Quick property search"
          >
            <div className="hero-search-tabs" role="tablist" aria-label="Listing type">
              <button
                type="button"
                role="tab"
                aria-selected={listingTab === 'BUY'}
                className={listingTab === 'BUY' ? 'is-active' : ''}
                onClick={() => setListingTab('BUY')}
              >
                Buy
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={listingTab === 'RENT'}
                className={listingTab === 'RENT' ? 'is-active' : ''}
                onClick={() => setListingTab('RENT')}
              >
                Rent
              </button>
            </div>

            <div className="hero-search-fields">
              <label className="hero-field">
                <span>Location</span>
                <select value={heroLocation} onChange={e => setHeroLocation(e.target.value)}>
                  <option value="">All Thane localities</option>
                  {filterLocations.map(l => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="hero-field hero-field-grow">
                <span>Search</span>
                <input
                  type="text"
                  value={heroQuery}
                  onChange={e => setHeroQuery(e.target.value)}
                  placeholder="Project, residence, or area..."
                />
              </label>

              <button type="submit" className="btn btn-dark hero-search-submit">
                <Search size={16} />
                <span>Search</span>
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* 2. Trust Highlights Strip */}
      <section className="trust-strip" aria-label="Why clients trust SM Properties">
        <div className="container trust-grid">
          {trustHighlights.map(({ icon: Icon, title, copy }) => (
            <div className="trust-item" key={title}>
              <Icon size={20} strokeWidth={1.6} />
              <div>
                <strong>{title}</strong>
                <span>{copy}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Editorial Approach Split */}
      <section className="section-block approach-section">
        <div className="container approach-grid">
          <Reveal className="approach-media">
            <PropertyImage
              src={editorialImages.approach}
              alt="Contemporary architectural residence bathed in natural daylight"
              aspectRatio="4 / 5"
            />
            <div className="approach-caption">
              <span>THANE · RESIDENTIAL & COMMERCIAL</span>
              <strong>Guided with clarity, never rushed.</strong>
            </div>
          </Reveal>

          <Reveal className="approach-copy" delay={0.1}>
            <span className="eyebrow">
              <i className="eyebrow-rule" aria-hidden="true" />
              A MORE PERSONAL PROPERTY JOURNEY
            </span>
            <h2>
              Good decisions begin with <em>good perspective.</em>
            </h2>
            <p className="editorial-lead">
              Finding a property is about far more than square footage and a pin on the map. It is about light, layout, neighbourhood rhythm, and how you want to live or work next.
            </p>
            <p>
              At SM Properties, every enquiry starts with listening. Whether you are shortlisting your next home, preparing to sell, leasing an office, or comparing Thane pockets, we keep the conversation direct, thoughtful, and grounded in what matters to you.
            </p>
            <div className="inline-actions">
              <Link className="btn btn-dark" to="/about">
                About SM Properties <ArrowUpRight size={16} />
              </Link>
              <Link className="under-link" to="/services">
                Explore our services <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Featured Properties */}
      {showFeatured && (
      <section className="section-block section-ivory-alt">
        <div className="container">
          <div className="section-header-row">
            <SectionHead
              eyebrow="FEATURED COLLECTION"
              title={
                <>
                  Homes & spaces worth <em>a closer look.</em>
                </>
              }
              copy="A curated selection of residential and commercial opportunities across Thane."
            />
            <div className="featured-controls">
              <div className="pill-tabs" role="tablist" aria-label="Filter featured properties">
                {(['ALL', 'BUY', 'RENT'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={featuredTab === tab}
                    className={featuredTab === tab ? 'is-active' : ''}
                    onClick={() => setFeaturedTab(tab)}
                  >
                    {tab === 'ALL' ? 'All' : tab === 'BUY' ? 'For Sale' : 'For Rent'}
                  </button>
                ))}
              </div>
              <Link className="under-link desktop-inline" to="/properties">
                View all ({liveProperties.length}) <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {loadingListings ? (
            <p style={{ padding: '32px 0', color: 'var(--muted)' }}>
              Loading featured listings...
            </p>
          ) : featuredList.length > 0 ? (
            <div className="property-grid grid-3">
              {featuredList.map(p => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <p style={{ padding: '32px 0', color: 'var(--muted)' }}>
              No published listings match this filter yet.
            </p>
          )}

          <div className="section-footer-cta">
            <Link className="btn btn-outline-dark" to="/properties">
              Explore full catalogue <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* 5. Property Categories Mosaic */}
      <section className="section-block">
        <div className="container">
          <SectionHead
            eyebrow="EXPLORE BY CATEGORY"
            title={
              <>
                Spaces shaped for <em>how you live.</em>
              </>
            }
            copy="Step directly into the type of property that fits your next chapter."
          />

          <div className="categories-mosaic">
            {categories.map(cat => (
              <Link key={cat.title} to={cat.to} className={`category-tile ${cat.span}`}>
                <PropertyImage src={cat.image} alt={cat.title} aspectRatio="16 / 10" />
                <div className="category-scrim" aria-hidden="true" />
                <div className="category-content">
                  <span>{cat.meta}</span>
                  <h3>{cat.title}</h3>
                  <div className="category-go">
                    <span>Explore listings</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Popular Locations Split */}
      <section className="split-band locations-band">
        <div className="split-band-media">
          <PropertyImage
            src={editorialImages.locations}
            alt="Modern architecture rising above Thane skyline"
          />
        </div>
        <div className="split-band-body">
          <Reveal>
            <span className="eyebrow">
              <i className="eyebrow-rule" aria-hidden="true" />
              POPULAR LOCATIONS
            </span>
            <h2>
              Rooted in Thane’s <em>key neighbourhoods.</em>
            </h2>
            <p className="split-copy">
              Select a locality to view matching homes and commercial spaces immediately.
            </p>
            <div className="location-index">
              {locationCounts.map((loc, idx) => (
                <Link
                  key={loc.slug}
                  to={`/properties?location=${loc.slug}`}
                  className="location-row"
                >
                  <span className="location-num">0{idx + 1}</span>
                  <span className="location-main">
                    <strong>{loc.label}</strong>
                    <small>{loc.note}</small>
                  </span>
                  <span className="location-count">
                    {loc.count} {loc.count === 1 ? 'listing' : 'listings'}
                  </span>
                  <ArrowUpRight size={17} className="location-arrow" />
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Why Choose SM Properties + Representative Spotlight */}
      <section className="dark-advisory-band">
        <div className="dark-advisory-grid container">
          <Reveal className="dark-advisory-copy">
            <span className="eyebrow eyebrow-light">
              <i className="eyebrow-rule" aria-hidden="true" />
              WHY CHOOSE SM PROPERTIES
            </span>
            <h2>
              Real estate is personal. <em>Your experience should be too.</em>
            </h2>
            <p>
              Represented by <strong>{clientData.business.representative}</strong>, SM Properties brings an approachable, straightforward perspective to residential and commercial property decisions across Thane.
            </p>
            <div className="why-grid">
              {[
                { num: '01', title: 'Honest shortlisting', copy: 'Relevant homes and workspaces matched to your actual brief.' },
                { num: '02', title: 'Local context', copy: 'Practical insight on Thane pockets, commutes, and liveability.' },
                { num: '03', title: 'Responsive coordination', copy: 'Clear scheduling for site visits, questions, and follow-ups.' },
                { num: '04', title: 'Zero pressure', copy: 'Support that helps you decide comfortably on your own timeline.' }
              ].map(item => (
                <div className="why-item" key={item.num}>
                  <span>{item.num}</span>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </div>
              ))}
            </div>
            <Link className="btn btn-outline-light" to="/about">
              Meet Shreyas Mahajan <ArrowUpRight size={16} />
            </Link>
          </Reveal>

          <Reveal className="dark-advisory-media" delay={0.12}>
            <PropertyImage
              src={editorialImages.shreyasBand}
              alt="Refined sunlit residential interior"
              aspectRatio="4 / 5"
            />
          </Reveal>
        </div>
      </section>

      {/* 8. Services Editorial List */}
      <section className="section-block">
        <div className="container">
          <div className="section-header-row">
            <SectionHead
              eyebrow="ADVISORY SERVICES"
              title={
                <>
                  The right guidance, <em>at every step.</em>
                </>
              }
              copy="From buying your next home to positioning a property for sale, leasing, or commercial use."
            />
            <Link className="under-link desktop-inline" to="/services">
              All services <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="service-rows">
            {services.slice(0, 5).map((s, idx) => (
              <Link to={`/services/${s.slug}`} className="service-row-item" key={s.slug}>
                <span className="service-row-num">0{idx + 1}</span>
                <div className="service-row-text">
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </div>
                <div className="service-row-thumb">
                  <PropertyImage src={s.image} alt={s.title} aspectRatio="16 / 10" />
                </div>
                <span className="service-row-arrow" aria-hidden="true">
                  <ArrowUpRight size={18} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. How Our Process Works */}
      <section className="section-block section-ivory-alt">
        <div className="container">
          <SectionHead
            eyebrow="HOW IT WORKS"
            title={
              <>
                From first conversation <em>to front door.</em>
              </>
            }
            copy="Four clear stages designed to make buying, selling, or renting feel calm and organized."
          />

          <div className="process-grid">
            {[
              {
                num: '01',
                title: 'Understand',
                copy: 'We begin with your needs, budget comfort, locality preferences, and timeline.'
              },
              {
                num: '02',
                title: 'Discover',
                copy: 'Explore a focused shortlist with clear details, pricing, and practical context.'
              },
              {
                num: '03',
                title: 'Experience',
                copy: 'Visit properties in person with organized coordination and honest comparisons.'
              },
              {
                num: '04',
                title: 'Move forward',
                copy: 'Navigate discussions, checks, and next steps with responsive personal support.'
              }
            ].map(step => (
              <Reveal key={step.num} className="process-card">
                <div className="process-card-top">
                  <span className="process-num">{step.num}</span>
                  <Compass size={17} className="process-icon" />
                </div>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Testimonials */}
      {showTestimonials && (
      <section className="section-block">
        <div className="container">
          <SectionHead
            eyebrow="CLIENT PERSPECTIVES"
            title={
              <>
                A thoughtful experience <em>stays with you.</em>
              </>
            }
          />
          <div className="testimonials-grid">
            {testimonials.map(t => (
              <Reveal key={t.name} className="testimonial-card">
                <span className="quote-glyph" aria-hidden="true">
                  “
                </span>
                <blockquote>{t.quote}</blockquote>
                <div className="testimonial-author">
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 11. Property Owners Banner */}
      <section className="owner-split-banner">
        <div className="owner-split-media">
          <PropertyImage
            src={editorialImages.ownerBanner}
            alt="Luxury home living space prepared for presentation"
          />
        </div>
        <div className="owner-split-content">
          <Reveal>
            <span className="eyebrow eyebrow-light">
              <i className="eyebrow-rule" aria-hidden="true" />
              FOR PROPERTY OWNERS
            </span>
            <h2>
              Your property deserves <em>the right introduction.</em>
            </h2>
            <p>
              Thinking of selling or renting out your home or commercial space? Share a few quick details and begin a straightforward conversation about positioning and next steps.
            </p>
            <div className="inline-actions">
              <Link className="btn btn-light" to="/list-your-property">
                List your property <ArrowUpRight size={16} />
              </Link>
              <Link className="hero-text-link" to="/contact">
                <span>Speak with Shreyas</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 12. Closing Contact CTA */}
      <CTASection />
    </main>
  )
}
