import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Heart, Trash2 } from 'lucide-react'
import type { Property } from '../types'
import { publicService } from '../services/publicService'
import { useStore } from '../context'
import { useDocumentTitle } from '../hooks'
import { PageHero, PropertyCard, SectionHead } from '../components/UI'

export default function WishlistPage() {
  useDocumentTitle('Saved Shortlist')
  const { wishlist, recent, clearWishlist } = useStore()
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

  const saved = allProps.filter(p => wishlist.includes(p.id))
  const recentlyViewed = recent
    .filter(id => !wishlist.includes(id))
    .map(id => allProps.find(p => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3)

  return (
    <main className="page-main">
      <PageHero
        eyebrow="YOUR SHORTLIST"
        title={
          <>
            Places you’ve <em>kept in mind.</em>
          </>
        }
        copy="Your saved properties stay stored on this device so you can revisit or compare them anytime."
        compact
      />

      <section className="section-block">
        <div className="container">
          {loading ? (
            <p style={{ color: 'var(--muted)', padding: '32px 0' }}>Loading saved properties...</p>
          ) : saved.length > 0 ? (
            <>
              <div className="utility-toolbar">
                <span className="eyebrow">
                  {saved.length} {saved.length === 1 ? 'PROPERTY' : 'PROPERTIES'} SAVED
                </span>
                <div className="utility-toolbar-actions">
                  <Link to="/compare" className="btn btn-outline-dark btn-sm">
                    Open Compare
                  </Link>
                  <button
                    type="button"
                    className="text-danger-btn"
                    onClick={clearWishlist}
                  >
                    <Trash2 size={14} /> Clear shortlist
                  </button>
                </div>
              </div>
              <div className="property-grid grid-3">
                {saved.map(p => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Heart size={26} />
              </div>
              <h3>Your shortlist is currently empty.</h3>
              <p>
                Tap the heart icon on any property card to save homes and commercial spaces here for easy review.
              </p>
              <div className="empty-state-actions">
                <Link className="btn btn-dark" to="/properties">
                  Explore properties <ArrowUpRight size={16} />
                </Link>
                <Link className="btn btn-outline-dark" to="/properties?listingType=BUY">
                  Homes for sale
                </Link>
              </div>
            </div>
          )}

          {recentlyViewed.length > 0 && (
            <div className="recent-block">
              <SectionHead
                eyebrow="RECENTLY VIEWED"
                title={
                  <>
                    Pick up where you <em>left off.</em>
                  </>
                }
              />
              <div className="property-grid grid-3">
                {recentlyViewed.map(p => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
