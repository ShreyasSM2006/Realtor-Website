import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, GitCompareArrows, Plus, Trash2, X } from 'lucide-react'
import type { Property } from '../types'
import { publicService } from '../services/publicService'
import { useStore } from '../context'
import { useDocumentTitle } from '../hooks'
import { PageHero } from '../components/UI'
import { PropertyImage } from '../components/PropertyImage'

export default function ComparePage() {
  useDocumentTitle('Compare Properties')
  const { compare, toggleCompare, clearCompare } = useStore()
  const [allProps, setAllProps] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    publicService
      .getProperties({ limit: 50 })
      .then((res) => {
        if (active) setAllProps(res.items)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const selected = compare
    .map(id => allProps.find(p => p.id === id))
    .filter((p): p is Property => Boolean(p))

  const rows: { label: string; render: (p: Property) => string }[] = [
    { label: 'Listing Type', render: p => (p.listingType === 'BUY' ? 'For Sale' : 'For Rent') },
    { label: 'Category', render: p => p.category },
    { label: 'Property Type', render: p => p.type },
    { label: 'Location', render: p => p.location },
    { label: 'Configuration', render: p => (p.bhk ? `${p.bhk} BHK` : 'Commercial') },
    { label: 'Carpet Area', render: p => `${p.area.toLocaleString('en-IN')} sq. ft.` },
    {
      label: 'Rate / sq.ft.',
      render: p =>
        p.listingType === 'BUY'
          ? `₹${Math.round(p.price / p.area).toLocaleString('en-IN')} / sq.ft.`
          : `₹${Math.round(p.price / p.area).toLocaleString('en-IN')} / sq.ft. mo`
    },
    { label: 'Bathrooms', render: p => String(p.bathrooms) },
    { label: 'Furnishing', render: p => p.furnishing },
    { label: 'Possession', render: p => p.possession },
    { label: 'Floor', render: p => p.floor || '—' },
    { label: 'Facing', render: p => p.facing || '—' },
    { label: 'Parking', render: p => p.parking || '—' },
    { label: 'Amenities', render: p => p.amenities.join(', ') }
  ]

  const emptySlots = Math.max(0, 3 - selected.length)

  return (
    <main className="page-main">
      <PageHero
        eyebrow="PROPERTY COMPARISON"
        title={
          <>
            Compare the details. <em>Choose with clarity.</em>
          </>
        }
        copy="Review up to three properties side by side across price, area, configuration, possession, and amenities."
        compact
      />

      <section className="section-block">
        <div className="container">
          {loading ? (
            <p style={{ color: 'var(--muted)', padding: '32px 0' }}>Loading properties...</p>
          ) : selected.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <GitCompareArrows size={26} />
              </div>
              <h3>No properties selected to compare yet.</h3>
              <p>
                Click the Compare button on up to three property cards to see their specifications side by side here.
              </p>
              <Link className="btn btn-dark" to="/properties">
                Browse properties <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              <div className="utility-toolbar">
                <span className="eyebrow">{selected.length} OF 3 PROPERTIES SELECTED</span>
                <div className="utility-toolbar-actions">
                  {selected.length < 3 && (
                    <Link to="/properties" className="btn btn-outline-dark btn-sm">
                      <Plus size={14} /> Add property
                    </Link>
                  )}
                  <button
                    type="button"
                    className="text-danger-btn"
                    onClick={clearCompare}
                  >
                    <Trash2 size={14} /> Clear all
                  </button>
                </div>
              </div>

              <div className="compare-scroll-wrap">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th className="compare-sticky-col compare-corner">Specification</th>
                      {selected.map(p => (
                        <th key={p.id} className="compare-prop-head">
                          <div className="compare-head-card">
                            <button
                              type="button"
                              className="compare-remove-btn"
                              onClick={() => toggleCompare(p.id, p.title)}
                              aria-label={`Remove ${p.title} from comparison`}
                            >
                              <X size={14} />
                            </button>
                            <Link to={`/properties/${p.slug}`} className="compare-head-img">
                              <PropertyImage src={p.image} alt={p.title} aspectRatio="16 / 10" />
                            </Link>
                            <div className="compare-head-meta">
                              <Link to={`/properties/${p.slug}`} className="compare-head-title">
                                {p.title}
                              </Link>
                              <strong className="compare-head-price">{p.priceLabel}</strong>
                              <Link to={`/properties/${p.slug}`} className="compare-head-cta">
                                View details <ArrowUpRight size={13} />
                              </Link>
                            </div>
                          </div>
                        </th>
                      ))}
                      {Array.from({ length: emptySlots }).map((_, idx) => (
                        <th key={`slot-${idx}`} className="compare-empty-head">
                          <Link to="/properties" className="compare-add-slot">
                            <Plus size={22} />
                            <span>Add property</span>
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(row => (
                      <tr key={row.label}>
                        <th className="compare-sticky-col compare-row-label">{row.label}</th>
                        {selected.map(p => (
                          <td key={`${p.id}-${row.label}`}>{row.render(p)}</td>
                        ))}
                        {Array.from({ length: emptySlots }).map((_, idx) => (
                          <td key={`empty-${row.label}-${idx}`} className="compare-empty-cell">
                            —
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
