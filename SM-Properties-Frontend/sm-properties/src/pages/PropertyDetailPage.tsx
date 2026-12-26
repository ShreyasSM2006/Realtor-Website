import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  Check,
  Compass,
  GitCompareArrows,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Ruler,
  X
} from 'lucide-react'
import { clientData } from '../config'
import { properties } from '../data'
import { useStore } from '../context'
import { useDocumentTitle } from '../hooks'
import { EnquiryForm, PropertyCard, SectionHead } from '../components/UI'
import { PropertyImage } from '../components/PropertyImage'
import NotFoundPage from './NotFoundPage'

export default function PropertyDetailPage() {
  const { slug } = useParams()
  const p = properties.find(x => x.slug === slug)
  const { hasWishlist, toggleWishlist, hasCompare, toggleCompare, trackRecent } = useStore()
  const [imgIdx, setImgIdx] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [formMode, setFormMode] = useState<'enquiry' | 'visit'>('enquiry')

  useDocumentTitle(p ? p.title : 'Property Not Found')

  useEffect(() => {
    setImgIdx(0)
    if (p) trackRecent(p.id)
  }, [p, trackRecent])

  if (!p) return <NotFoundPage />

  const gallery = p.images.length ? p.images : [p.image]
  const saved = hasWishlist(p.id)
  const comparing = hasCompare(p.id)

  // Always pick 3 meaningful similar properties
  const sameLocality = properties.filter(x => x.id !== p.id && x.locality === p.locality)
  const sameCategory = properties.filter(
    x => x.id !== p.id && x.locality !== p.locality && x.category === p.category
  )
  const others = properties.filter(
    x => x.id !== p.id && x.locality !== p.locality && x.category !== p.category
  )
  const similar = [...sameLocality, ...sameCategory, ...others].slice(0, 3)

  const prevImg = () => setImgIdx(i => (i - 1 + gallery.length) % gallery.length)
  const nextImg = () => setImgIdx(i => (i + 1) % gallery.length)

  return (
    <main className="page-main">
      <div className="container detail-container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/properties">Properties</Link>
          <span>/</span>
          <span className="breadcrumb-current">{p.title}</span>
        </nav>

        {/* Title & Price Header */}
        <div className="detail-header">
          <div className="detail-header-left">
            <div className="detail-badges">
              <span className="listing-pill">{p.listingType === 'BUY' ? 'FOR SALE' : 'FOR RENT'}</span>
              <span className="category-pill-dark">{p.category}</span>
              <span className="detail-id-tag">Ref {p.id}</span>
            </div>
            <h1>{p.title}</h1>
            <p className="detail-location">
              <MapPin size={16} />
              <span>{p.location}</span>
            </p>
          </div>

          <div className="detail-header-right">
            <div className="detail-price-box">
              <strong>{p.priceLabel}</strong>
              <span>{p.listingType === 'RENT' ? 'Monthly rent' : 'Asking price'}</span>
            </div>
            <div className="detail-quick-actions">
              <button
                type="button"
                className={`detail-action-btn ${saved ? 'is-active' : ''}`}
                onClick={() => toggleWishlist(p.id, p.title)}
              >
                <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </button>
              <button
                type="button"
                className={`detail-action-btn ${comparing ? 'is-active' : ''}`}
                onClick={() => toggleCompare(p.id, p.title)}
              >
                <GitCompareArrows size={16} />
                <span>{comparing ? 'Comparing' : 'Compare'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Large Editorial Image Gallery */}
        <div className="detail-gallery">
          <div className="detail-gallery-main">
            <PropertyImage
              src={gallery[imgIdx]}
              alt={`${p.title} photo ${imgIdx + 1}`}
              priority
            />
            <button
              type="button"
              className="gallery-expand-btn"
              onClick={() => setLightbox(true)}
              aria-label="Open full-screen gallery"
            >
              <Maximize2 size={16} />
            </button>
            {gallery.length > 1 && (
              <div className="gallery-nav-controls">
                <button type="button" onClick={prevImg} aria-label="Previous image">
                  <ArrowLeft size={18} />
                </button>
                <span className="gallery-counter">
                  {String(imgIdx + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
                </span>
                <button type="button" onClick={nextImg} aria-label="Next image">
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="detail-gallery-thumbs">
              {gallery.map((im, i) => (
                <button
                  type="button"
                  key={`${im}-${i}`}
                  className={i === imgIdx ? 'is-current' : ''}
                  onClick={() => setImgIdx(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <PropertyImage src={im} alt={`${p.title} thumbnail ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Specifications + Sticky Enquiry Card */}
        <div className="detail-layout">
          <div className="detail-main">
            <div className="spec-strip">
              <div className="spec-cell">
                <BedDouble size={19} />
                <strong>{p.bhk ? `${p.bhk} BHK` : 'Commercial'}</strong>
                <span>Configuration</span>
              </div>
              <div className="spec-cell">
                <Bath size={19} />
                <strong>{p.bathrooms}</strong>
                <span>Bathrooms</span>
              </div>
              <div className="spec-cell">
                <Ruler size={19} />
                <strong>{p.area.toLocaleString('en-IN')}</strong>
                <span>Carpet sq.ft.</span>
              </div>
              <div className="spec-cell">
                <Building2 size={19} />
                <strong>{p.possession}</strong>
                <span>Availability</span>
              </div>
            </div>

            <div className="detail-section">
              <span className="eyebrow">
                <i className="eyebrow-rule" aria-hidden="true" />
                PROPERTY OVERVIEW
              </span>
              <h2>
                A space designed <em>for how you live.</em>
              </h2>
              <p className="detail-body-copy">{p.description}</p>

              {p.highlights && p.highlights.length > 0 && (
                <ul className="detail-highlights">
                  {p.highlights.map(h => (
                    <li key={h}>
                      <Check size={16} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="detail-section">
              <h3>Property specifications</h3>
              <div className="specs-table">
                <div><span>Reference ID</span><strong>{p.id}</strong></div>
                <div><span>Property Type</span><strong>{p.type}</strong></div>
                <div><span>Category</span><strong>{p.category}</strong></div>
                <div><span>Furnishing</span><strong>{p.furnishing}</strong></div>
                <div><span>Possession</span><strong>{p.possession}</strong></div>
                {p.floor && <div><span>Floor</span><strong>{p.floor}</strong></div>}
                {p.facing && <div><span>Facing</span><strong>{p.facing}</strong></div>}
                {p.parking && <div><span>Parking</span><strong>{p.parking}</strong></div>}
              </div>
            </div>

            <div className="detail-section">
              <h3>Features & amenities</h3>
              <div className="amenity-tags">
                {p.amenities.map(a => (
                  <span key={a} className="amenity-tag">
                    <Check size={15} />
                    {a}
                  </span>
                ))}
              </div>
            </div>

            <div className="detail-section">
              <h3>About the location</h3>
              <div className="location-card">
                <Compass size={22} className="location-card-icon" />
                <div>
                  <strong>{p.location}</strong>
                  <p>
                    {p.neighbourhoodNote ||
                      `${p.location} offers a convenient setting with everyday essentials, neighbourhood services, and key transit connections across Thane.`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside className="detail-sidebar">
            <div className="enquiry-panel">
              <div className="enquiry-mode-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={formMode === 'enquiry'}
                  className={formMode === 'enquiry' ? 'is-active' : ''}
                  onClick={() => setFormMode('enquiry')}
                >
                  Enquire
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={formMode === 'visit'}
                  className={formMode === 'visit' ? 'is-active' : ''}
                  onClick={() => setFormMode('visit')}
                >
                  <CalendarDays size={15} />
                  Schedule visit
                </button>
              </div>

              <EnquiryForm property={p} mode={formMode} />

              <div className="enquiry-panel-divider" />

              <a
                className="btn btn-whatsapp full-btn"
                href={`https://wa.me/${clientData.business.whatsapp}?text=${encodeURIComponent(
                  `Hello SM Properties, I am interested in ${p.title} (${p.id}) in ${p.location}.`
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={17} />
                WhatsApp about this property
              </a>
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        <section className="related-section">
          <SectionHead
            eyebrow="SIMILAR PROPERTIES"
            title={
              <>
                You may also <em>like.</em>
              </>
            }
          />
          <div className="property-grid grid-3">
            {similar.map(item => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </section>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
          >
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightbox(false)}
              aria-label="Close gallery"
            >
              <X size={24} />
            </button>
            <div className="lightbox-content" onClick={e => e.stopPropagation()}>
              <img src={gallery[imgIdx]} alt={`${p.title} full view ${imgIdx + 1}`} />
              {gallery.length > 1 && (
                <div className="lightbox-controls">
                  <button type="button" onClick={prevImg} aria-label="Previous image">
                    <ArrowLeft size={20} />
                  </button>
                  <span>
                    {imgIdx + 1} / {gallery.length}
                  </span>
                  <button type="button" onClick={nextImg} aria-label="Next image">
                    <ArrowRight size={20} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
