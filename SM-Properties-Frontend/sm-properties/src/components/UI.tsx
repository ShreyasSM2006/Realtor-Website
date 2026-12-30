import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Bath,
  BedDouble,
  CheckCircle2,
  GitCompareArrows,
  Heart,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  X
} from 'lucide-react'
import { clientData } from '../config'
import type { Property } from '../types'
import { useStore } from '../context'
import { publicService } from '../services/publicService'
import { PropertyImage } from './PropertyImage'

export function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

// Smooth editorial reveal that never traps elements at opacity:0
export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 18
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function SectionHead({
  eyebrow,
  title,
  copy,
  align = 'left'
}: {
  eyebrow: string
  title: React.ReactNode
  copy?: string
  align?: 'left' | 'center'
}) {
  return (
    <Reveal className={`section-head ${align === 'center' ? 'is-center' : ''}`}>
      <span className="eyebrow">
        <i className="eyebrow-rule" aria-hidden="true" />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </Reveal>
  )
}

export function PageHero({
  eyebrow,
  title,
  copy,
  compact = false,
  actions
}: {
  eyebrow: string
  title: React.ReactNode
  copy: string
  compact?: boolean
  actions?: React.ReactNode
}) {
  return (
    <section className={`page-hero ${compact ? 'is-compact' : ''}`}>
      <div className="container">
        <motion.div
          className="page-hero-inner"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="eyebrow">
            <i className="eyebrow-rule" aria-hidden="true" />
            {eyebrow}
          </span>
          <h1>{title}</h1>
          <p>{copy}</p>
          {actions && <div className="page-hero-actions">{actions}</div>}
        </motion.div>
      </div>
    </section>
  )
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { wishlist, compare } = useStore()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const navLinks: [string, string][] = [
    ['Home', '/'],
    ['Properties', '/properties'],
    ['Services', '/services'],
    ['About', '/about'],
    ['Contact', '/contact']
  ]

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="brand" aria-label="SM Properties home">
          <span className="brand-mark">SM</span>
          <span className="brand-text">
            <strong>SM PROPERTIES</strong>
            <small>THANE · MAHARASHTRA</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {navLinks.map(([label, path]) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link
            to="/wishlist"
            className="header-icon-link"
            aria-label={`Saved properties (${wishlist.length})`}
            title="Wishlist"
          >
            <Heart size={18} />
            {wishlist.length > 0 && <span className="header-badge">{wishlist.length}</span>}
          </Link>
          <Link
            to="/compare"
            className="header-icon-link"
            aria-label={`Compare properties (${compare.length})`}
            title="Compare"
          >
            <GitCompareArrows size={18} />
            {compare.length > 0 && <span className="header-badge">{compare.length}</span>}
          </Link>
          <Link className="nav-owner-link" to="/list-your-property">
            List Property
          </Link>
          <Link className="nav-enquire-btn" to="/contact">
            <span>Enquire</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="mobile-header-right">
          <Link
            to="/wishlist"
            className="header-icon-link"
            aria-label={`Saved properties (${wishlist.length})`}
          >
            <Heart size={19} />
            {wishlist.length > 0 && <span className="header-badge">{wishlist.length}</span>}
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setOpen(v => !v)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-nav-inner">
              {navLinks.map(([label, path]) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === '/'}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
                >
                  <span>{label}</span>
                  <ArrowUpRight size={17} />
                </NavLink>
              ))}
              <Link to="/compare" className="mobile-nav-link">
                <span>Compare ({compare.length}/3)</span>
                <ArrowUpRight size={17} />
              </Link>
              <Link to="/wishlist" className="mobile-nav-link">
                <span>Wishlist ({wishlist.length})</span>
                <ArrowUpRight size={17} />
              </Link>
              <div className="mobile-nav-ctas">
                <Link to="/list-your-property" className="btn btn-outline-dark full-btn">
                  List your property <ArrowUpRight size={16} />
                </Link>
                <Link to="/contact" className="btn btn-dark full-btn">
                  Start an enquiry <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand-col">
            <Link to="/" className="brand brand-light">
              <span className="brand-mark">SM</span>
              <span className="brand-text">
                <strong>SM PROPERTIES</strong>
                <small>THANE · MAHARASHTRA</small>
              </span>
            </Link>
            <p className="footer-tagline">
              A considered approach to finding, selling, and renting properties across Thane.
            </p>
            <p className="footer-rep">Represented by {clientData.business.representative}</p>
          </div>

          <div className="footer-col">
            <span className="footer-heading">Explore</span>
            <Link to="/properties">All Properties</Link>
            <Link to="/properties?listingType=BUY">Properties for Sale</Link>
            <Link to="/properties?listingType=RENT">Properties for Rent</Link>
            <Link to="/services">Advisory Services</Link>
            <Link to="/about">About SM Properties</Link>
          </div>

          <div className="footer-col">
            <span className="footer-heading">Owners & Tools</span>
            <Link to="/list-your-property">List Your Property</Link>
            <Link to="/wishlist">Saved Shortlist</Link>
            <Link to="/compare">Compare Properties</Link>
            <Link to="/contact">Contact & Enquiries</Link>
            <button type="button" className="footer-link-btn" onClick={scrollToTop}>
              Back to top ↑
            </button>
          </div>

          <div className="footer-col">
            <span className="footer-heading">Get in Touch</span>
            <a href={`tel:${clientData.business.phone.replace(/\s+/g, '')}`}>
              {clientData.business.phone}
            </a>
            <a href={`mailto:${clientData.business.email}`}>{clientData.business.email}</a>
            <a
              href={`https://wa.me/${clientData.business.whatsapp}?text=${encodeURIComponent(
                'Hello SM Properties, I would like to discuss a property requirement.'
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp Advisory ↗
            </a>
            <span className="footer-address">{clientData.business.address}</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SM Properties. All rights reserved.</span>
          <span>Thane residential & commercial advisory</span>
          <span>Frontend showcase · Independent verification advised</span>
        </div>
      </div>
    </footer>
  )
}

export function WhatsAppButton() {
  return (
    <a
      className="whatsapp-float"
      href={`https://wa.me/${clientData.business.whatsapp}?text=${encodeURIComponent(
        'Hello SM Properties, I would like to know more about your properties.'
      )}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with SM Properties on WhatsApp"
    >
      <MessageCircle size={20} />
      <span>WhatsApp</span>
    </a>
  )
}

export function ToastContainer() {
  const { toasts, dismissToast } = useStore()
  return (
    <div className="toast-stack" aria-live="polite">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            className={`toast-item ${t.tone === 'warn' ? 'is-warn' : ''}`}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22 }}
          >
            <span>{t.message}</span>
            <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss message">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function CompareTray() {
  const { compare, clearCompare } = useStore()
  const { pathname } = useLocation()
  if (compare.length === 0 || pathname === '/compare') return null

  return (
    <motion.div
      className="compare-tray"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
    >
      <div className="compare-tray-info">
        <GitCompareArrows size={17} />
        <span>
          <strong>{compare.length}</strong> of 3 selected for comparison
        </span>
      </div>
      <div className="compare-tray-actions">
        <button type="button" onClick={clearCompare} className="compare-tray-clear">
          Clear
        </button>
        <Link to="/compare" className="compare-tray-go">
          Compare now <ArrowRight size={15} />
        </Link>
      </div>
    </motion.div>
  )
}

export function PropertyCard({ property: p }: { property: Property }) {
  const { hasWishlist, toggleWishlist, hasCompare, toggleCompare } = useStore()
  const saved = hasWishlist(p.id)
  const comparing = hasCompare(p.id)

  return (
    <article className="property-card">
      <div className="property-card-media">
        <Link
          to={`/properties/${p.slug}`}
          className="property-card-img-link"
          aria-label={`View ${p.title}`}
        >
          <PropertyImage src={p.image} alt={`${p.title} in ${p.location}`} aspectRatio="4 / 3" />
        </Link>

        <div className="property-badges">
          <span className="listing-pill">{p.listingType === 'BUY' ? 'FOR SALE' : 'FOR RENT'}</span>
          <span className="category-pill">{p.category}</span>
        </div>

        <button
          type="button"
          className={`card-icon-btn heart-btn ${saved ? 'is-active' : ''}`}
          onClick={e => {
            e.preventDefault()
            e.stopPropagation()
            toggleWishlist(p.id, p.title)
          }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${p.title} from wishlist` : `Save ${p.title} to wishlist`}
          title={saved ? 'Saved in wishlist' : 'Save to wishlist'}
        >
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>

        <div className="property-media-bottom">
          <button
            type="button"
            className={`compare-pill ${comparing ? 'is-active' : ''}`}
            onClick={e => {
              e.preventDefault()
              e.stopPropagation()
              toggleCompare(p.id, p.title)
            }}
            aria-pressed={comparing}
          >
            <GitCompareArrows size={13} />
            <span>{comparing ? 'In Compare' : 'Compare'}</span>
          </button>
          <span className="property-ref">{p.id}</span>
        </div>
      </div>

      <div className="property-card-body">
        <div className="property-card-top">
          <span className="property-location">
            <MapPin size={14} />
            <span>{p.location}</span>
          </span>
          <span className="property-type-tag">{p.type}</span>
        </div>

        <h3 className="property-title">
          <Link to={`/properties/${p.slug}`}>{p.title}</Link>
        </h3>

        <div className="property-price-row">
          <strong className="property-price">{p.priceLabel}</strong>
          <span className="property-possession">{p.possession}</span>
        </div>

        <div className="property-meta">
          <span>
            <BedDouble size={15} />
            {p.bhk ? `${p.bhk} BHK` : 'Commercial'}
          </span>
          <span>
            <Ruler size={15} />
            {p.area.toLocaleString('en-IN')} sq.ft.
          </span>
          <span>
            <Bath size={15} />
            {p.bathrooms} {p.bathrooms === 1 ? 'Bath' : 'Baths'}
          </span>
        </div>

        <div className="property-card-footer">
          <Link to={`/properties/${p.slug}`} className="card-details-link">
            <span>View Details</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  )
}

export function CTASection() {
  return (
    <section className="cta-strip">
      <div className="container">
        <Reveal className="cta-strip-inner">
          <span className="eyebrow">
            <i className="eyebrow-rule" aria-hidden="true" />
            YOUR NEXT CHAPTER STARTS HERE
            <i className="eyebrow-rule" aria-hidden="true" />
          </span>
          <h2>
            Let’s find the <em>right place.</em>
          </h2>
          <p>
            Whether you are exploring a move, considering a sale, or evaluating commercial space in Thane — begin with a clear conversation.
          </p>
          <div className="cta-strip-actions">
            <Link className="btn btn-dark" to="/contact">
              Start a conversation <ArrowUpRight size={16} />
            </Link>
            <Link className="btn btn-outline-dark" to="/properties">
              Browse properties <ArrowRight size={16} />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export function Modal({
  open,
  close,
  children
}: {
  open: boolean
  close: () => void
  children: React.ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={close}
        >
          <motion.div
            className="modal-card"
            initial={{ y: 20, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 14, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onMouseDown={e => e.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={close} aria-label="Close modal">
              <X size={20} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function EnquiryForm({
  property,
  mode = 'enquiry',
  onDone
}: {
  property?: Property
  mode?: 'enquiry' | 'visit'
  onDone?: () => void
}) {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [visitTime, setVisitTime] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.')
      return
    }
    if (mode === 'visit' && !date) {
      setError('Please choose your preferred visit date.')
      return
    }
    setError('')
    setSubmitting(true)

    try {
      if (mode === 'visit') {
        await publicService.submitSiteVisit({
          customerName: name.trim(),
          email: email.trim() || undefined,
          phone: phone.trim(),
          propertyId: property?.id,
          propertyReference: property?.id,
          propertyTitle: property?.title,
          visitDate: date,
          visitTime: visitTime || undefined,
          message: message.trim() || undefined,
          website,
        })
      } else {
        await publicService.submitInquiry({
          name: name.trim(),
          email: email.trim() || undefined,
          phone: phone.trim(),
          propertyId: property?.id,
          propertyReference: property?.id,
          topic: property ? `Enquiry: ${property.title}` : 'General enquiry',
          source: property ? 'PROPERTY_DETAIL' : 'MODAL',
          message: message.trim() || undefined,
          website,
        })
      }
      setSent(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit right now. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="success-state">
        <CheckCircle2 size={44} strokeWidth={1.6} />
        <span className="eyebrow">
          {mode === 'visit' ? 'REQUEST RECEIVED' : 'ENQUIRY SUBMITTED'}
        </span>
        <h3>
          Thank you, <em>{name.split(' ')[0]}.</em>
        </h3>
        <p>
          {mode === 'visit'
            ? 'Your site visit request has been saved. Our team will contact you to confirm availability and timing.'
            : 'Your enquiry has been saved and shared with SM Properties. We will follow up shortly.'}
        </p>
        {onDone ? (
          <button type="button" className="btn btn-dark" onClick={onDone}>
            Close window
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={() => {
              setSent(false)
              setMessage('')
            }}
          >
            Send another request
          </button>
        )}
      </div>
    )
  }

  return (
    <form className="form-stack" onSubmit={(e) => void handleSubmit(e)} noValidate>
      <span className="eyebrow">
        {mode === 'visit' ? 'SCHEDULE A WALKTHROUGH' : 'LET’S START A CONVERSATION'}
      </span>
      <h3>
        {mode === 'visit'
          ? 'Request a site visit'
          : property
          ? 'Enquire about this property'
          : 'How can we help?'}
      </h3>
      {property && (
        <p className="form-context">
          {property.title} · {property.id} · {property.priceLabel}
        </p>
      )}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ display: 'none' }}
      />
      <label className="form-field">
        <span>Full name *</span>
        <input
          required
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Your full name"
        />
      </label>
      <label className="form-field">
        <span>Phone number *</span>
        <input
          required
          value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="+91 98765 43210"
        />
      </label>
      <label className="form-field">
        <span>Email address</span>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </label>
      {mode === 'visit' && (
        <div className="form-two">
          <label className="form-field">
            <span>Preferred date *</span>
            <input
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </label>
          <label className="form-field">
            <span>Preferred time</span>
            <input
              type="time"
              value={visitTime}
              onChange={e => setVisitTime(e.target.value)}
            />
          </label>
        </div>
      )}
      <label className="form-field">
        <span>Message</span>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder={
            mode === 'visit'
              ? 'Preferred time slot or questions about the property...'
              : 'Tell us a little about what you are looking for...'
          }
        />
      </label>
      {error && <p className="form-error">{error}</p>}
      <button type="submit" disabled={submitting} className="btn btn-dark full-btn">
        {submitting
          ? 'Submitting...'
          : mode === 'visit'
          ? 'Request site visit'
          : 'Submit enquiry'}{' '}
        <ArrowUpRight size={16} />
      </button>
      <p className="form-disclaimer">
        {mode === 'visit'
          ? 'Submitting a request does not confirm an appointment; our team will reach out to coordinate.'
          : 'Your details are kept private and used only to respond to your enquiry.'}
      </p>
    </form>
  )
}

export function FAQ({ items }: { items: [string, string][] }) {
  const [active, setActive] = useState<number | null>(0)
  return (
    <div className="faq-list">
      {items.map(([q, a], i) => {
        const isOpen = active === i
        return (
          <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={q}>
            <button
              type="button"
              onClick={() => setActive(isOpen ? null : i)}
              aria-expanded={isOpen}
            >
              <span>{q}</span>
              <span className="faq-icon">{isOpen ? <Minus size={18} /> : <Plus size={18} />}</span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  className="faq-answer-wrap"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p>{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
