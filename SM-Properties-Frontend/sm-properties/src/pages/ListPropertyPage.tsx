import { useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  KeyRound,
  ShieldCheck
} from 'lucide-react'
import { editorialImages } from '../data'
import { useDocumentTitle } from '../hooks'
import { publicService, TYPE_TO_ENUM } from '../services/publicService'
import { FAQ, Reveal, SectionHead } from '../components/UI'
import { PropertyImage } from '../components/PropertyImage'

const stepLabels = ['Property basics', 'Expectations & ownership', 'Your details']

export default function ListPropertyPage() {
  useDocumentTitle('List Your Property')

  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [website, setWebsite] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    intent: 'Sell',
    type: 'Apartment / Flat',
    location: '',
    bhk: '2 BHK',
    area: '',
    price: '',
    ownership: 'Sole owner',
    timeline: 'Within one month',
    description: '',
    name: '',
    phone: '',
    email: ''
  })

  const set = (k: keyof typeof form, v: string) => {
    setForm(old => ({ ...old, [k]: v }))
    if (error) setError('')
  }

  const validateStep = (idx: number) => {
    if (idx === 0) {
      if (!form.location.trim()) return 'Please enter the property locality or project name.'
      if (!form.area.trim() || Number(form.area) <= 0)
        return 'Please enter a valid carpet area in sq. ft.'
    }
    if (idx === 1) {
      if (!form.price.trim() || Number(form.price) <= 0)
        return `Please enter your expected ${form.intent === 'Sell' ? 'selling price' : 'monthly rent'}.`
    }
    if (idx === 2) {
      if (form.name.trim().length < 2) return 'Please enter your full name.'
      if (!/^[0-9+\-\s]{10,16}$/.test(form.phone.trim()))
        return 'Please enter a valid 10–15 digit phone number.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
        return 'Please enter a valid email address.'
    }
    return ''
  }

  const handleNext = () => {
    const err = validateStep(step)
    if (err) {
      setError(err)
      return
    }
    setError('')
    setStep(s => s + 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (step < 2) {
      handleNext()
      return
    }
    const err = validateStep(2)
    if (err) {
      setError(err)
      return
    }
    setError('')
    setSubmitting(true)

    try {
      const propertyType = TYPE_TO_ENUM[form.type] || 'OTHER'
      const category =
        propertyType === 'OFFICE' || propertyType === 'SHOP' || propertyType === 'SHOWROOM'
          ? 'COMMERCIAL'
          : propertyType === 'PLOT'
            ? 'LAND'
            : 'RESIDENTIAL'
      const bhkMatch = form.bhk.match(/(\d+)/)
      const bedrooms = bhkMatch ? Number(bhkMatch[1]) : null

      await publicService.submitOwnerSubmission({
        ownerName: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim(),
        propertyType,
        propertyTitle: `${form.bhk !== 'Not applicable' ? `${form.bhk} ` : ''}${form.type} in ${form.location.trim()}`,
        location: form.location.trim(),
        category,
        listingPurpose: form.intent === 'Rent' ? 'RENT' : 'SALE',
        bedrooms,
        area: form.area ? Number(form.area) : null,
        expectedPrice: form.price ? Number(form.price) : null,
        ownershipStatus: form.ownership,
        timeline: form.timeline,
        details: form.description.trim() || undefined,
        website,
      })
      setDone(true)
    } catch (submissionErr) {
      setError(
        submissionErr instanceof Error
          ? submissionErr.message
          : 'Unable to submit property details right now. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setDone(false)
    setStep(0)
    setError('')
    setForm({
      intent: 'Sell',
      type: 'Apartment / Flat',
      location: '',
      bhk: '2 BHK',
      area: '',
      price: '',
      ownership: 'Sole owner',
      timeline: 'Within one month',
      description: '',
      name: '',
      phone: '',
      email: ''
    })
  }

  return (
    <main className="page-main">
      {/* Split Owner Hero */}
      <section className="owner-hero">
        <div className="container owner-hero-grid">
          <div className="owner-hero-copy">
            <span className="eyebrow">
              <i className="eyebrow-rule" aria-hidden="true" />
              FOR PROPERTY OWNERS & LANDLORDS
            </span>
            <h1>
              Your property deserves <em>the right introduction.</em>
            </h1>
            <p>
              Planning to sell or rent out a residence or commercial space in Thane? Share a few essential details and begin a straightforward, private conversation about positioning and next steps.
            </p>
            <div className="inline-actions">
              <a href="#owner-form" className="btn btn-dark">
                Submit property details <ArrowDown size={16} />
              </a>
            </div>
          </div>
          <div className="owner-hero-media">
            <PropertyImage
              src={editorialImages.ownerHero}
              alt="Sunlit contemporary residence ready for sale or lease"
              aspectRatio="4 / 3"
              priority
            />
          </div>
        </div>
      </section>

      {/* Benefits / Process */}
      <section className="section-block">
        <div className="container">
          <SectionHead
            eyebrow="HOW LISTING WORKS"
            title={
              <>
                A little more clarity <em>at every step.</em>
              </>
            }
          />
          <div className="values-grid">
            {[
              {
                num: '01',
                title: 'Share the essentials',
                copy: 'Complete the short 3-step enquiry with locality, layout, area, and expected price or monthly rent.'
              },
              {
                num: '02',
                title: 'Review context together',
                copy: 'We discuss how your property fits its immediate neighbourhood and your preferred selling or leasing timeline.'
              },
              {
                num: '03',
                title: 'Coordinate genuine interest',
                copy: 'Plan organized enquiries and viewings with clarity — always keeping you in control of decisions.'
              }
            ].map(item => (
              <Reveal key={item.num} className="value-card">
                <span>{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Multi-step Wizard Form Section */}
      <section className="owner-form-band" id="owner-form">
        <div className="container owner-form-grid">
          <div className="owner-form-intro">
            <span className="eyebrow eyebrow-light">
              <i className="eyebrow-rule" aria-hidden="true" />
              START WITH THE DETAILS
            </span>
            <h2>
              Tell us about <em>your property.</em>
            </h2>
            <p>
              Sharing accurate details helps us understand your requirements before our first conversation. This takes about two minutes.
            </p>
            <div className="owner-trust-list">
              <span>
                <ShieldCheck size={18} /> Your contact details stay private
              </span>
              <span>
                <Clock3 size={18} /> No obligation to list or commit
              </span>
              <span>
                <KeyRound size={18} /> Owners & authorized representatives welcome
              </span>
            </div>
          </div>

          <div className="wizard-card">
            {done ? (
              <div className="success-state">
                <CheckCircle2 size={46} strokeWidth={1.6} />
                <span className="eyebrow">SUBMISSION RECEIVED</span>
                <h3>
                  Thank you, <em>{form.name.split(' ')[0]}.</em>
                </h3>
                <p>
                  Your {form.intent.toLowerCase()} submission for a {form.type} in {form.location} ({form.area} sq.ft.) has been saved for review. Our team will reach out before anything is listed publicly.
                </p>
                <div className="wizard-summary-box">
                  <div><span>Intent</span><strong>{form.intent}</strong></div>
                  <div><span>Configuration</span><strong>{form.bhk}</strong></div>
                  <div><span>Expected {form.intent === 'Sell' ? 'Price' : 'Rent'}</span><strong>₹{Number(form.price).toLocaleString('en-IN')}</strong></div>
                  <div><span>Timeline</span><strong>{form.timeline}</strong></div>
                </div>
                <button type="button" className="btn btn-dark" onClick={resetForm}>
                  Submit another property
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <div className="wizard-top">
                  <span>PROPERTY OWNER ENQUIRY</span>
                  <span>
                    STEP 0{step + 1} / 0{stepLabels.length}
                  </span>
                </div>

                <div className="wizard-progress" aria-hidden="true">
                  {stepLabels.map((lbl, i) => (
                    <div key={lbl} className={i <= step ? 'is-filled' : ''} />
                  ))}
                </div>

                <div className="wizard-step-tags">
                  {stepLabels.map((lbl, i) => (
                    <span
                      key={lbl}
                      className={i === step ? 'is-current' : i < step ? 'is-done' : ''}
                    >
                      {i + 1}. {lbl}
                    </span>
                  ))}
                </div>

                {step === 0 && (
                  <div className="form-stack wizard-fields">
                    <h3>First, the property basics.</h3>
                    <div className="form-field">
                      <span>What would you like to do?</span>
                      <div className="segmented segmented-lg">
                        <button
                          type="button"
                          className={form.intent === 'Sell' ? 'is-selected' : ''}
                          onClick={() => set('intent', 'Sell')}
                        >
                          Sell property
                        </button>
                        <button
                          type="button"
                          className={form.intent === 'Rent' ? 'is-selected' : ''}
                          onClick={() => set('intent', 'Rent')}
                        >
                          Rent out property
                        </button>
                      </div>
                    </div>

                    <label className="form-field">
                      <span>Property type</span>
                      <select value={form.type} onChange={e => set('type', e.target.value)}>
                        {[
                          'Apartment / Flat',
                          'Villa / Independent House',
                          'Commercial office',
                          'Shop / Retail',
                          'Plot / Land',
                          'Other'
                        ].map(x => (
                          <option key={x} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="form-field">
                      <span>Location / Project name *</span>
                      <input
                        value={form.location}
                        onChange={e => set('location', e.target.value)}
                        placeholder="e.g. Hiranandani Estate, Thane West"
                      />
                    </label>

                    <div className="form-two">
                      <label className="form-field">
                        <span>Configuration</span>
                        <select value={form.bhk} onChange={e => set('bhk', e.target.value)}>
                          {[
                            '1 RK',
                            '1 BHK',
                            '2 BHK',
                            '3 BHK',
                            '4 BHK',
                            '5+ BHK',
                            'Not applicable'
                          ].map(x => (
                            <option key={x} value={x}>
                              {x}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="form-field">
                        <span>Carpet area (sq. ft.) *</span>
                        <input
                          type="number"
                          min="1"
                          value={form.area}
                          onChange={e => set('area', e.target.value)}
                          placeholder="e.g. 950"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="form-stack wizard-fields">
                    <h3>Expectations & ownership.</h3>
                    <label className="form-field">
                      <span>
                        Expected {form.intent === 'Sell' ? 'selling price' : 'monthly rent'} (₹) *
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={form.price}
                        onChange={e => set('price', e.target.value)}
                        placeholder={form.intent === 'Sell' ? 'e.g. 14500000' : 'e.g. 38000'}
                      />
                    </label>

                    <div className="form-two">
                      <label className="form-field">
                        <span>Ownership status</span>
                        <select
                          value={form.ownership}
                          onChange={e => set('ownership', e.target.value)}
                        >
                          {['Sole owner', 'Joint owner', 'Authorized representative'].map(x => (
                            <option key={x} value={x}>
                              {x}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="form-field">
                        <span>Preferred timeline</span>
                        <select
                          value={form.timeline}
                          onChange={e => set('timeline', e.target.value)}
                        >
                          {[
                            'Immediately',
                            'Within one month',
                            'Within three months',
                            'Just exploring'
                          ].map(x => (
                            <option key={x} value={x}>
                              {x}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="form-field">
                      <span>Additional property details</span>
                      <textarea
                        value={form.description}
                        onChange={e => set('description', e.target.value)}
                        placeholder="Furnishing condition, floor number, parking, balcony views, or notes..."
                      />
                    </label>
                  </div>
                )}

                {step === 2 && (
                  <div className="form-stack wizard-fields">
                    <h3>How can we reach you?</h3>
                    <label className="form-field">
                      <span>Owner / Representative name *</span>
                      <input
                        value={form.name}
                        onChange={e => set('name', e.target.value)}
                        placeholder="Your full name"
                      />
                    </label>
                    <div className="form-two">
                      <label className="form-field">
                        <span>Phone number *</span>
                        <input
                          value={form.phone}
                          onChange={e => set('phone', e.target.value)}
                          placeholder="+91 98765 43210"
                        />
                      </label>
                      <label className="form-field">
                        <span>Email address *</span>
                        <input
                          type="email"
                          value={form.email}
                          onChange={e => set('email', e.target.value)}
                          placeholder="you@example.com"
                        />
                      </label>
                    </div>

                    <div className="wizard-summary-box">
                      <div><span>Listing for</span><strong>{form.intent} · {form.type}</strong></div>
                      <div><span>Location</span><strong>{form.location || '—'}</strong></div>
                      <div><span>Size</span><strong>{form.bhk} · {form.area ? `${form.area} sq.ft.` : '—'}</strong></div>
                      <div><span>Expected</span><strong>{form.price ? `₹${Number(form.price).toLocaleString('en-IN')}` : '—'}</strong></div>
                    </div>

                    <p className="form-disclaimer">
                      Your submission is stored privately for review and is never published automatically.
                    </p>
                  </div>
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

                {error && <p className="form-error">{error}</p>}

                <div className="wizard-actions">
                  {step > 0 ? (
                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      onClick={() => {
                        setStep(s => s - 1)
                        setError('')
                      }}
                    >
                      <ArrowLeft size={16} /> Back
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 2 ? (
                    <button type="button" className="btn btn-dark" onClick={handleNext}>
                      Continue <ArrowRight size={16} />
                    </button>
                  ) : (
                    <button type="submit" disabled={submitting} className="btn btn-dark">
                      {submitting ? 'Submitting...' : 'Submit enquiry'} <ArrowUpRight size={16} />
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Owner FAQ */}
      <section className="section-block section-ivory-alt">
        <div className="container faq-layout">
          <SectionHead
            eyebrow="GOOD TO KNOW"
            title={
              <>
                Owner <em>questions.</em>
              </>
            }
            copy="Quick clarity on what happens after you share your property details."
          />
          <FAQ
            items={[
              [
                'Does submitting this form mean my property is listed immediately?',
                'No. It simply starts a conversation. Property details and ownership information are discussed and confirmed with you before any listing decision.'
              ],
              [
                'Can I submit a rental property or commercial space?',
                'Yes. Select Rent out property in the first step and choose your residential or commercial property type.'
              ],
              [
                'Can a joint owner or authorized representative enquire?',
                'Yes. Select the appropriate option under Ownership status in step two.'
              ],
              [
                'Is there any obligation to proceed?',
                'None. Sharing details does not create any obligation to list, market, or transact.'
              ]
            ]}
          />
        </div>
      </section>
    </main>
  )
}
