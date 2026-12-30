import { useEffect, useState } from 'react'
import { ArrowUpRight, CheckCircle2, Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { clientData } from '../config'
import { useDocumentTitle } from '../hooks'
import { publicService, type PublicSiteSettings } from '../services/publicService'
import { PageHero } from '../components/UI'

export default function ContactPage() {
  useDocumentTitle('Contact Us')
  const [settings, setSettings] = useState<PublicSiteSettings | null>(null)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [topic, setTopic] = useState('Buying a property')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    publicService.getPublicSettings().then(setSettings).catch(() => undefined)
  }, [])

  const businessPhone = settings?.businessPhone || clientData.business.phone
  const businessEmail = settings?.businessEmail || clientData.business.email
  const whatsappNumber = settings?.whatsappNumber || clientData.business.whatsapp
  const businessAddress = settings?.businessAddress || clientData.business.address
  const businessHours = settings?.businessHours || clientData.business.hours
  const repName = settings?.representativeName || clientData.business.representative

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) return setError('Please enter your full name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError('Please enter a valid email address.')
    if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim()))
      return setError('Please enter a valid phone number.')
    if (message.trim().length < 5)
      return setError('Please share a brief note about your requirement.')
    setError('')
    setSubmitting(true)
    try {
      await publicService.submitInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        topic,
        source: 'CONTACT_PAGE',
        message: message.trim(),
        website,
      })
      setSent(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send enquiry right now. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-main">
      <PageHero
        eyebrow="GET IN TOUCH"
        title={
          <>
            A good conversation <em>is a good beginning.</em>
          </>
        }
        copy="Tell us what you have in mind across buying, selling, renting, or commercial space in Thane — and we’ll help you plan a sensible next step."
        compact
      />

      <section className="section-block">
        <div className="container contact-grid">
          <div className="contact-info-col">
            <span className="eyebrow">
              <i className="eyebrow-rule" aria-hidden="true" />
              REACH SM PROPERTIES
            </span>
            <h2>
              We’re here <em>to help.</em>
            </h2>
            <p className="contact-intro">
              Reach out directly to <strong>{repName}</strong> by phone, email, or WhatsApp to discuss any Thane property requirement.
            </p>

            <div className="contact-links-list">
              <a href={`tel:${businessPhone.replace(/\s+/g, '')}`} className="contact-row">
                <Phone size={19} />
                <div>
                  <small>Phone</small>
                  <strong>{businessPhone}</strong>
                </div>
              </a>
              <a href={`mailto:${businessEmail}`} className="contact-row">
                <Mail size={19} />
                <div>
                  <small>Email</small>
                  <strong>{businessEmail}</strong>
                </div>
              </a>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  'Hello SM Properties, I would like to discuss a property requirement.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="contact-row"
              >
                <MessageCircle size={19} />
                <div>
                  <small>WhatsApp</small>
                  <strong>Start a WhatsApp chat ↗</strong>
                </div>
              </a>
              <div className="contact-row">
                <Clock3 size={19} />
                <div>
                  <small>Availability</small>
                  <strong>{businessHours}</strong>
                </div>
              </div>
            </div>

            <div className="service-area-card">
              <MapPin size={22} />
              <div>
                <strong>{businessAddress}</strong>
                <p>
                  Serving Thane West, Ghodbunder Road, Hiranandani Estate, Majiwada, Manpada, and Pokhran Road.
                </p>
              </div>
            </div>

            <a
              className="btn btn-whatsapp full-btn"
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                'Hello SM Properties, I would like to connect regarding a property in Thane.'
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} />
              Message on WhatsApp
            </a>
          </div>

          <div className="contact-form-panel">
            {sent ? (
              <div className="success-state">
                <CheckCircle2 size={46} strokeWidth={1.6} />
                <span className="eyebrow">ENQUIRY RECEIVED</span>
                <h3>
                  Thank you, <em>{name.split(' ')[0]}.</em>
                </h3>
                <p>
                  Your enquiry regarding <strong>{topic}</strong> has been saved. Our team will get back to you soon.
                </p>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => {
                    setSent(false)
                    setMessage('')
                  }}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form className="form-stack" onSubmit={(e) => void handleSubmit(e)} noValidate>
                <span className="eyebrow">SEND AN ENQUIRY</span>
                <h3>What can we help you with?</h3>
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
                <div className="form-two">
                  <label className="form-field">
                    <span>Your name *</span>
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Full name"
                    />
                  </label>
                  <label className="form-field">
                    <span>Phone number *</span>
                    <input
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </label>
                </div>
                <label className="form-field">
                  <span>Email address *</span>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
                <label className="form-field">
                  <span>I’m interested in</span>
                  <select value={topic} onChange={e => setTopic(e.target.value)}>
                    <option>Buying a property</option>
                    <option>Renting a property</option>
                    <option>Selling my property</option>
                    <option>Renting out my property</option>
                    <option>Commercial property</option>
                    <option>Property consultation</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Your message *</span>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Share your preferred Thane locality, budget, configuration, or questions..."
                  />
                </label>
                {error && <p className="form-error">{error}</p>}
                <button type="submit" disabled={submitting} className="btn btn-dark full-btn">
                  {submitting ? 'Sending...' : 'Send enquiry'} <ArrowUpRight size={16} />
                </button>
                <p className="form-disclaimer">
                  Your enquiry is stored securely and reviewed directly by SM Properties.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
