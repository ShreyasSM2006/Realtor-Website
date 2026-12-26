import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { allAmenities, filterLocations, properties, propertyTypes } from '../data'
import { formatMoneyShort, useDocumentTitle } from '../hooks'
import { PropertyCard } from '../components/UI'

type Filters = {
  listingType: string
  category: string
  type: string
  location: string[]
  bhk: string[]
  minPrice: string
  maxPrice: string
  minArea: string
  maxArea: string
  furnishing: string
  possession: string
  amenities: string[]
  search: string
}

const emptyFilters: Filters = {
  listingType: '',
  category: '',
  type: '',
  location: [],
  bhk: [],
  minPrice: '',
  maxPrice: '',
  minArea: '',
  maxArea: '',
  furnishing: '',
  possession: '',
  amenities: [],
  search: ''
}

function splitClean(values: string[]): string[] {
  return values
    .flatMap(v => v.split(','))
    .map(v => v.trim())
    .filter(Boolean)
}

function readFiltersFromParams(params: URLSearchParams): Filters {
  return {
    listingType: params.get('listingType') || '',
    category: params.get('category') || '',
    type: params.get('type') || '',
    location: splitClean(params.getAll('location')),
    bhk: splitClean(params.getAll('bhk')),
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    minArea: params.get('minArea') || '',
    maxArea: params.get('maxArea') || '',
    furnishing: params.get('furnishing') || '',
    possession: params.get('possession') || '',
    amenities: splitClean(params.getAll('amenities')),
    search: params.get('search') || ''
  }
}

export default function PropertiesPage() {
  useDocumentTitle('Properties in Thane')
  const [params, setParams] = useSearchParams()
  const [f, setF] = useState<Filters>(() => readFiltersFromParams(params))
  const [sort, setSort] = useState('newest')
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    setF(readFiltersFromParams(params))
  }, [params])

  useEffect(() => {
    if (!drawerOpen) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  const update = (next: Filters) => {
    setF(next)
    const p = new URLSearchParams()
    ;(Object.entries(next) as [keyof Filters, string | string[]][]).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        if (v.length) p.set(k, v.join(','))
      } else if (v.trim()) {
        p.set(k, v.trim())
      }
    })
    setParams(p, { replace: true })
  }

  const toggleArr = (key: 'location' | 'bhk' | 'amenities', val: string) => {
    update({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter(x => x !== val) : [...f[key], val]
    })
  }

  const results = useMemo(() => {
    let arr = properties.filter(p => p.status === 'AVAILABLE')

    if (f.listingType) arr = arr.filter(p => p.listingType === f.listingType)
    if (f.category) arr = arr.filter(p => p.category === f.category)
    if (f.type) arr = arr.filter(p => p.type === f.type)
    if (f.location.length) arr = arr.filter(p => f.location.includes(p.locality))
    if (f.bhk.length) {
      arr = arr.filter(p => {
        const key = p.bhk === 0 ? 'Commercial' : p.bhk >= 5 ? '5+' : String(p.bhk)
        return f.bhk.includes(key)
      })
    }
    if (f.minPrice && !Number.isNaN(Number(f.minPrice))) {
      arr = arr.filter(p => p.price >= Number(f.minPrice))
    }
    if (f.maxPrice && !Number.isNaN(Number(f.maxPrice))) {
      arr = arr.filter(p => p.price <= Number(f.maxPrice))
    }
    if (f.minArea && !Number.isNaN(Number(f.minArea))) {
      arr = arr.filter(p => p.area >= Number(f.minArea))
    }
    if (f.maxArea && !Number.isNaN(Number(f.maxArea))) {
      arr = arr.filter(p => p.area <= Number(f.maxArea))
    }
    if (f.furnishing) arr = arr.filter(p => p.furnishing === f.furnishing)
    if (f.possession) arr = arr.filter(p => p.possession === f.possession)
    if (f.amenities.length) {
      arr = arr.filter(p => f.amenities.every(a => p.amenities.includes(a)))
    }
    if (f.search.trim()) {
      const q = f.search.trim().toLowerCase()
      arr = arr.filter(p =>
        `${p.title} ${p.location} ${p.locality} ${p.type} ${p.category} ${p.id} ${p.description}`
          .toLowerCase()
          .includes(q)
      )
    }

    return [...arr].sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price
      if (sort === 'price-high') return b.price - a.price
      if (sort === 'area') return b.area - a.area
      return b.date.localeCompare(a.date)
    })
  }, [f, sort])

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; remove: () => void }[] = []
    if (f.listingType) {
      chips.push({
        key: 'listingType',
        label: f.listingType === 'BUY' ? 'Buy' : 'Rent',
        remove: () => update({ ...f, listingType: '' })
      })
    }
    if (f.category) {
      chips.push({
        key: 'category',
        label: f.category,
        remove: () => update({ ...f, category: '' })
      })
    }
    if (f.type) {
      chips.push({
        key: 'type',
        label: f.type,
        remove: () => update({ ...f, type: '' })
      })
    }
    f.location.forEach(loc => {
      const label = filterLocations.find(x => x.value === loc)?.label || loc
      chips.push({
        key: `loc-${loc}`,
        label,
        remove: () => update({ ...f, location: f.location.filter(x => x !== loc) })
      })
    })
    f.bhk.forEach(b => {
      chips.push({
        key: `bhk-${b}`,
        label: b === 'Commercial' ? 'Commercial' : `${b} BHK`,
        remove: () => update({ ...f, bhk: f.bhk.filter(x => x !== b) })
      })
    })
    if (f.minPrice) {
      chips.push({
        key: 'minPrice',
        label: `Min ${formatMoneyShort(Number(f.minPrice))}`,
        remove: () => update({ ...f, minPrice: '' })
      })
    }
    if (f.maxPrice) {
      chips.push({
        key: 'maxPrice',
        label: `Max ${formatMoneyShort(Number(f.maxPrice))}`,
        remove: () => update({ ...f, maxPrice: '' })
      })
    }
    if (f.minArea) {
      chips.push({
        key: 'minArea',
        label: `Min ${f.minArea} sq.ft.`,
        remove: () => update({ ...f, minArea: '' })
      })
    }
    if (f.maxArea) {
      chips.push({
        key: 'maxArea',
        label: `Max ${f.maxArea} sq.ft.`,
        remove: () => update({ ...f, maxArea: '' })
      })
    }
    if (f.furnishing) {
      chips.push({
        key: 'furnishing',
        label: f.furnishing,
        remove: () => update({ ...f, furnishing: '' })
      })
    }
    if (f.possession) {
      chips.push({
        key: 'possession',
        label: f.possession,
        remove: () => update({ ...f, possession: '' })
      })
    }
    f.amenities.forEach(a => {
      chips.push({
        key: `am-${a}`,
        label: a,
        remove: () => update({ ...f, amenities: f.amenities.filter(x => x !== a) })
      })
    })
    if (f.search.trim()) {
      chips.push({
        key: 'search',
        label: `“${f.search.trim()}”`,
        remove: () => update({ ...f, search: '' })
      })
    }
    return chips
  }, [f])

  const activeCount = activeChips.length

  const renderFilterGroups = () => (
    <div className="filter-groups">
      <div className="filter-group">
        <span className="filter-label">Listing type</span>
        <div className="segmented">
          <button
            type="button"
            className={f.listingType === '' ? 'is-selected' : ''}
            onClick={() => update({ ...f, listingType: '' })}
          >
            All
          </button>
          <button
            type="button"
            className={f.listingType === 'BUY' ? 'is-selected' : ''}
            onClick={() => update({ ...f, listingType: f.listingType === 'BUY' ? '' : 'BUY' })}
          >
            Buy
          </button>
          <button
            type="button"
            className={f.listingType === 'RENT' ? 'is-selected' : ''}
            onClick={() => update({ ...f, listingType: f.listingType === 'RENT' ? '' : 'RENT' })}
          >
            Rent
          </button>
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Category</span>
        <div className="segmented">
          <button
            type="button"
            className={f.category === '' ? 'is-selected' : ''}
            onClick={() => update({ ...f, category: '' })}
          >
            All
          </button>
          <button
            type="button"
            className={f.category === 'Residential' ? 'is-selected' : ''}
            onClick={() =>
              update({ ...f, category: f.category === 'Residential' ? '' : 'Residential' })
            }
          >
            Residential
          </button>
          <button
            type="button"
            className={f.category === 'Commercial' ? 'is-selected' : ''}
            onClick={() =>
              update({ ...f, category: f.category === 'Commercial' ? '' : 'Commercial' })
            }
          >
            Commercial
          </button>
        </div>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-type">
          Property type
        </label>
        <select
          id="filter-type"
          value={f.type}
          onChange={e => update({ ...f, type: e.target.value })}
        >
          <option value="">All property types</option>
          {propertyTypes.map(t => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <span className="filter-label">Location</span>
        <div className="filter-check-list">
          {filterLocations.map(loc => {
            const count = properties.filter(p => p.locality === loc.value).length
            return (
              <label className="checkline" key={loc.value}>
                <input
                  type="checkbox"
                  checked={f.location.includes(loc.value)}
                  onChange={() => toggleArr('location', loc.value)}
                />
                <span className="checkline-text">{loc.label}</span>
                <span className="checkline-count">{count}</span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Configuration</span>
        <div className="chip-options">
          {['1', '2', '3', '4', '5+', 'Commercial'].map(cfg => (
            <button
              type="button"
              key={cfg}
              className={f.bhk.includes(cfg) ? 'is-chosen' : ''}
              onClick={() => toggleArr('bhk', cfg)}
            >
              {cfg === 'Commercial' ? 'Commercial' : `${cfg} BHK`}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Price range (₹)</span>
        <div className="range-inputs">
          <input
            type="number"
            min="0"
            placeholder="Min price"
            value={f.minPrice}
            onChange={e => update({ ...f, minPrice: e.target.value })}
            aria-label="Minimum price"
          />
          <input
            type="number"
            min="0"
            placeholder="Max price"
            value={f.maxPrice}
            onChange={e => update({ ...f, maxPrice: e.target.value })}
            aria-label="Maximum price"
          />
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Carpet area (sq.ft.)</span>
        <div className="range-inputs">
          <input
            type="number"
            min="0"
            placeholder="Min sq.ft."
            value={f.minArea}
            onChange={e => update({ ...f, minArea: e.target.value })}
            aria-label="Minimum area"
          />
          <input
            type="number"
            min="0"
            placeholder="Max sq.ft."
            value={f.maxArea}
            onChange={e => update({ ...f, maxArea: e.target.value })}
            aria-label="Maximum area"
          />
        </div>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-furnishing">
          Furnishing
        </label>
        <select
          id="filter-furnishing"
          value={f.furnishing}
          onChange={e => update({ ...f, furnishing: e.target.value })}
        >
          <option value="">Any furnishing</option>
          {['Furnished', 'Semi-furnished', 'Unfurnished'].map(x => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-possession">
          Possession
        </label>
        <select
          id="filter-possession"
          value={f.possession}
          onChange={e => update({ ...f, possession: e.target.value })}
        >
          <option value="">Any status</option>
          {['Ready to move', 'Under construction'].map(x => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <span className="filter-label">Amenities</span>
        <div className="amenity-check-grid">
          {allAmenities.map(a => (
            <label className="checkline" key={a}>
              <input
                type="checkbox"
                checked={f.amenities.includes(a)}
                onChange={() => toggleArr('amenities', a)}
              />
              <span className="checkline-text">{a}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <main className="page-main">
      {/* Compact Header + Search */}
      <section className="listing-hero">
        <div className="container">
          <div className="listing-hero-top">
            <div>
              <span className="eyebrow">
                <i className="eyebrow-rule" aria-hidden="true" />
                THE PROPERTY COLLECTION
              </span>
              <h1>
                Find a place that <em>feels like yours.</em>
              </h1>
              <p>
                Explore curated residential and commercial properties across Thane.
              </p>
            </div>
            <div className="listing-count-pill">
              <strong>{results.length}</strong>
              <span>{results.length === 1 ? 'Property' : 'Properties'} available</span>
            </div>
          </div>

          <div className="portal-search-bar">
            <Search size={19} className="portal-search-icon" />
            <input
              type="text"
              value={f.search}
              onChange={e => update({ ...f, search: e.target.value })}
              placeholder="Search by property name, project, or locality (e.g. Manpada, Villa, Office)..."
              aria-label="Search properties"
            />
            {f.search && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => update({ ...f, search: '' })}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
            <button
              type="button"
              className="mobile-filter-trigger"
              onClick={() => setDrawerOpen(true)}
            >
              <SlidersHorizontal size={16} />
              <span>Filters</span>
              {activeCount > 0 && <b className="filter-count-dot">{activeCount}</b>}
            </button>
          </div>
        </div>
      </section>

      {/* Main Listing Portal Layout */}
      <section className="listing-portal container">
        <aside className="filters-sidebar" aria-label="Property filters">
          <div className="filters-sidebar-head">
            <span>Filters {activeCount > 0 ? `(${activeCount})` : ''}</span>
            {activeCount > 0 && (
              <button
                type="button"
                className="clear-filters-btn"
                onClick={() => update(emptyFilters)}
              >
                <RotateCcw size={13} /> Clear all
              </button>
            )}
          </div>
          {renderFilterGroups()}
        </aside>

        <div className="results-column">
          <div className="results-toolbar">
            <div className="results-summary">
              <h2>
                {results.length} {results.length === 1 ? 'property' : 'properties'}
              </h2>
              <span>
                {activeCount > 0
                  ? `Filtered by ${activeCount} ${activeCount === 1 ? 'criterion' : 'criteria'}`
                  : 'Showing all available listings in Thane'}
              </span>
            </div>

            <div className="results-sort-wrap">
              <label htmlFor="sort-select">Sort by</label>
              <select
                id="sort-select"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="area">Area: Largest first</option>
              </select>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="active-filters-row" aria-label="Active filters">
              {activeChips.map(chip => (
                <button
                  type="button"
                  key={chip.key}
                  className="active-chip"
                  onClick={chip.remove}
                >
                  <span>{chip.label}</span>
                  <X size={13} />
                </button>
              ))}
              <button
                type="button"
                className="active-chip-clear"
                onClick={() => update(emptyFilters)}
              >
                Clear all
              </button>
            </div>
          )}

          {results.length > 0 ? (
            <div className="property-grid results-grid">
              {results.map(p => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Search size={26} />
              </div>
              <h3>No properties match your current filters.</h3>
              <p>
                Try clearing a locality, widening your price range, or resetting all filters to view the full collection.
              </p>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => update(emptyFilters)}
              >
                Reset all filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              className="filter-drawer"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
            >
              <div className="filter-drawer-head">
                <strong>Refine search {activeCount > 0 ? `(${activeCount})` : ''}</strong>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={22} />
                </button>
              </div>
              <div className="filter-drawer-body">{renderFilterGroups()}</div>
              <div className="filter-drawer-foot">
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => update(emptyFilters)}
                >
                  Clear all
                </button>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => setDrawerOpen(false)}
                >
                  Show {results.length} {results.length === 1 ? 'result' : 'results'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
