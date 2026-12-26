
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Search, Plus, Pencil, Trash2, Star, Building2, MapPin,
  X, Eye, Archive, CheckCircle2, Clock3, ImagePlus
} from 'lucide-react'
import {
  propertyService,
  type AdminProperty,
  type PropertyInput,
  type PropertyCategory,
  type PropertyType,
  type ListingPurpose,
  type Availability,
  type Furnishing,
  type PropertyStatus,
} from '../services/propertyService'

const emptyForm: PropertyInput = {
  referenceId: '',
  slug: '',
  title: '',
  description: '',
  category: 'RESIDENTIAL',
  propertyType: 'APARTMENT',
  listingPurpose: 'SALE',
  availability: 'READY_TO_MOVE',
  furnishing: 'UNFURNISHED',
  price: null,
  bedrooms: null,
  bathrooms: null,
  area: null,
  areaUnit: 'SQ_FT',
  floorNumber: null,
  totalFloors: null,
  facing: '',
  parkingSpaces: null,
  parkingType: '',
  address: '',
  locality: '',
  city: 'Thane',
  state: 'Maharashtra',
  country: 'India',
  status: 'DRAFT',
  isFeatured: false,
  images: [],
  amenities: [],
}

const inputClass =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10'

const labelClass = 'mb-1.5 block text-xs font-semibold text-gray-600'

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  )
}

function StatusBadge({ status }: { status: PropertyStatus }) {
  const styles: Record<PropertyStatus, string> = {
    DRAFT: 'bg-amber-50 text-amber-700',
    PUBLISHED: 'bg-emerald-50 text-emerald-700',
    ARCHIVED: 'bg-gray-100 text-gray-600',
  }

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}

function PropertyModal({
  property,
  onClose,
  onSave,
}: {
  property: AdminProperty | null
  onClose: () => void
  onSave: (input: PropertyInput, id?: string) => Promise<void>
}) {
  const [form, setForm] = useState<PropertyInput>(
    property
      ? {
          referenceId: property.referenceId,
          slug: property.slug,
          title: property.title,
          description: property.description,
          category: property.category,
          propertyType: property.propertyType,
          listingPurpose: property.listingPurpose,
          availability: property.availability,
          furnishing: property.furnishing,
          price: property.price,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          area: property.area,
          areaUnit: property.areaUnit,
          floorNumber: property.floorNumber,
          totalFloors: property.totalFloors,
          facing: property.facing,
          parkingSpaces: property.parkingSpaces,
          parkingType: property.parkingType,
          address: property.address,
          locality: property.locality,
          city: property.city,
          state: property.state,
          country: property.country,
          status: property.status,
          isFeatured: property.isFeatured,
          images: property.images,
          amenities: property.amenities,
        }
      : emptyForm
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof PropertyInput>(key: K, value: PropertyInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (!form.title.trim() || !form.description.trim()) {
      setError('Please enter the property title and description.')
      return
    }

    if (!form.locality.trim() || !form.city.trim() || !form.state.trim()) {
      setError('Please complete the property location.')
      return
    }

    if (form.price !== null && form.price < 0) {
      setError('Price cannot be negative.')
      return
    }

    setSaving(true)
    try {
      await onSave(form, property?.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save property.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-3 py-8 sm:p-6">
      <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {property ? 'Edit property' : 'Add new property'}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Enter the property information below.
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-7 overflow-y-auto p-5 sm:p-7">
          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Basic information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Property title *">
                <input className={inputClass} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Serene Heights Residence" />
              </Field>
              <Field label="Reference ID">
                <input className={inputClass} value={form.referenceId} onChange={(e) => set('referenceId', e.target.value)} placeholder="Auto-generated if blank" />
              </Field>
              <Field label="Slug">
                <input className={inputClass} value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="Auto-generated if blank" />
              </Field>
              <Field label="Listing purpose">
                <select className={inputClass} value={form.listingPurpose} onChange={(e) => set('listingPurpose', e.target.value as ListingPurpose)}>
                  <option value="SALE">For sale</option>
                  <option value="RENT">For rent</option>
                </select>
              </Field>
              <Field label="Category">
                <select className={inputClass} value={form.category} onChange={(e) => set('category', e.target.value as PropertyCategory)}>
                  <option value="RESIDENTIAL">Residential</option>
                  <option value="COMMERCIAL">Commercial</option>
                  <option value="LAND">Land</option>
                  <option value="INDUSTRIAL">Industrial</option>
                </select>
              </Field>
              <Field label="Property type">
                <select className={inputClass} value={form.propertyType} onChange={(e) => set('propertyType', e.target.value as PropertyType)}>
                  <option value="APARTMENT">Apartment</option>
                  <option value="VILLA">Villa</option>
                  <option value="INDEPENDENT_HOUSE">Independent house</option>
                  <option value="PLOT">Plot</option>
                  <option value="OFFICE">Office</option>
                  <option value="SHOP">Shop</option>
                  <option value="SHOWROOM">Showroom</option>
                  <option value="WAREHOUSE">Warehouse</option>
                  <option value="OTHER">Other</option>
                </select>
              </Field>
              <Field label="Price (INR)">
                <input type="number" min="0" className={inputClass} value={form.price ?? ''} onChange={(e) => set('price', e.target.value === '' ? null : Number(e.target.value))} placeholder="e.g. 14800000" />
              </Field>
              <Field label="Availability">
                <select className={inputClass} value={form.availability} onChange={(e) => set('availability', e.target.value as Availability)}>
                  <option value="READY_TO_MOVE">Ready to move</option>
                  <option value="UNDER_CONSTRUCTION">Under construction</option>
                  <option value="UPCOMING">Upcoming</option>
                </select>
              </Field>
              <Field label="Furnishing">
                <select className={inputClass} value={form.furnishing} onChange={(e) => set('furnishing', e.target.value as Furnishing | '')}>
                  <option value="UNFURNISHED">Unfurnished</option>
                  <option value="SEMI_FURNISHED">Semi furnished</option>
                  <option value="FURNISHED">Furnished</option>
                  <option value="">Not specified</option>
                </select>
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Description *">
                <textarea rows={4} className={inputClass} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Describe the property..." />
              </Field>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Location</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Locality *">
                <input className={inputClass} value={form.locality} onChange={(e) => set('locality', e.target.value)} placeholder="e.g. Hiranandani Estate" />
              </Field>
              <Field label="City *">
                <input className={inputClass} value={form.city} onChange={(e) => set('city', e.target.value)} />
              </Field>
              <Field label="State *">
                <input className={inputClass} value={form.state} onChange={(e) => set('state', e.target.value)} />
              </Field>
              <Field label="Country">
                <input className={inputClass} value={form.country} onChange={(e) => set('country', e.target.value)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Full address">
                  <input className={inputClass} value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Building, street, area..." />
                </Field>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Specifications</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Bedrooms">
                <input type="number" min="0" className={inputClass} value={form.bedrooms ?? ''} onChange={(e) => set('bedrooms', e.target.value === '' ? null : Number(e.target.value))} />
              </Field>
              <Field label="Bathrooms">
                <input type="number" min="0" className={inputClass} value={form.bathrooms ?? ''} onChange={(e) => set('bathrooms', e.target.value === '' ? null : Number(e.target.value))} />
              </Field>
              <Field label="Area">
                <input type="number" min="0" className={inputClass} value={form.area ?? ''} onChange={(e) => set('area', e.target.value === '' ? null : Number(e.target.value))} />
              </Field>
              <Field label="Area unit">
                <select className={inputClass} value={form.areaUnit} onChange={(e) => set('areaUnit', e.target.value)}>
                  <option value="SQ_FT">Sq. ft.</option>
                  <option value="SQ_M">Sq. m.</option>
                  <option value="ACRE">Acre</option>
                  <option value="HECTARE">Hectare</option>
                </select>
              </Field>
              <Field label="Floor number">
                <input type="number" className={inputClass} value={form.floorNumber ?? ''} onChange={(e) => set('floorNumber', e.target.value === '' ? null : Number(e.target.value))} />
              </Field>
              <Field label="Total floors">
                <input type="number" min="0" className={inputClass} value={form.totalFloors ?? ''} onChange={(e) => set('totalFloors', e.target.value === '' ? null : Number(e.target.value))} />
              </Field>
              <Field label="Facing">
                <input className={inputClass} value={form.facing} onChange={(e) => set('facing', e.target.value)} placeholder="e.g. East" />
              </Field>
              <Field label="Parking spaces">
                <input type="number" min="0" className={inputClass} value={form.parkingSpaces ?? ''} onChange={(e) => set('parkingSpaces', e.target.value === '' ? null : Number(e.target.value))} />
              </Field>
              <Field label="Parking type">
                <input className={inputClass} value={form.parkingType} onChange={(e) => set('parkingType', e.target.value)} placeholder="e.g. Covered" />
              </Field>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Images</h3>
            <Field label="Image URLs (one URL per line)">
              <textarea
                rows={3}
                className={inputClass}
                value={form.images.join('\n')}
                onChange={(e) => set('images', e.target.value.split('\n').map((url) => url.trim()).filter(Boolean))}
                placeholder="https://example.com/property-image.jpg"
              />
            </Field>
            <p className="mt-1 text-xs text-gray-400">
              This version accepts image URLs. Actual file uploads and cloud storage integration will be added separately.
            </p>
            {form.images.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {form.images.map((url, index) => (
                  <div key={`${url}-${index}`} className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                    <img src={url} alt={`Property ${index + 1}`} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            )}
            {form.images.length === 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-400">
                <ImagePlus size={16} /> No images added yet.
              </div>
            )}
          </section>

          <section className="rounded-xl bg-gray-50 p-4">
            <h3 className="mb-4 text-sm font-bold text-gray-900">Publishing settings</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Listing status">
                <select className={inputClass} value={form.status} onChange={(e) => set('status', e.target.value as PropertyStatus)}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </Field>
              <label className="flex cursor-pointer items-center gap-3 self-end rounded-lg border border-gray-200 bg-white p-3">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} className="h-4 w-4 accent-emerald-700" />
                <span className="text-sm font-medium text-gray-700">Feature this property</span>
              </label>
            </div>
          </section>

          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50">
              Cancel
            </button>
            <button disabled={saving} type="submit" className="rounded-lg bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
              {saving ? 'Saving...' : property ? 'Save changes' : 'Create property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function PropertiesPage() {
  const [items, setItems] = useState<AdminProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [purposeFilter, setPurposeFilter] = useState('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminProperty | null>(null)

  const refresh = async () => {
    setLoading(true)
    try {
      setItems(await propertyService.getAll())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim()

    return items.filter((property) => {
      const matchesSearch =
        !query ||
        property.title.toLowerCase().includes(query) ||
        property.referenceId.toLowerCase().includes(query) ||
        property.locality.toLowerCase().includes(query) ||
        property.city.toLowerCase().includes(query)

      const matchesStatus = statusFilter === 'ALL' || property.status === statusFilter
      const matchesPurpose = purposeFilter === 'ALL' || property.listingPurpose === purposeFilter

      return matchesSearch && matchesStatus && matchesPurpose
    })
  }, [items, search, statusFilter, purposeFilter])

  const counts = {
    total: items.length,
    published: items.filter((item) => item.status === 'PUBLISHED').length,
    draft: items.filter((item) => item.status === 'DRAFT').length,
    featured: items.filter((item) => item.isFeatured).length,
  }

  const saveProperty = async (input: PropertyInput, id?: string) => {
    if (id) await propertyService.update(id, input)
    else await propertyService.create(input)
    await refresh()
  }

  const deleteProperty = async (property: AdminProperty) => {
    const confirmed = window.confirm(
      `Delete "${property.title}"? This action cannot be undone.`
    )
    if (!confirmed) return

    await propertyService.delete(property.id)
    await refresh()
  }

  const changeStatus = async (property: AdminProperty, status: PropertyStatus) => {
    await propertyService.updateStatus(property.id, status)
    await refresh()
  }

  const toggleFeatured = async (property: AdminProperty) => {
    await propertyService.toggleFeatured(property.id)
    await refresh()
  }

  const openEdit = (property: AdminProperty) => {
    setEditing(property)
    setModalOpen(true)
  }

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const formatPrice = (price: number | null, purpose: ListingPurpose) => {
    if (price === null) return 'Price on request'
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price)
    return purpose === 'RENT' ? `${formatted}/mo` : formatted
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Inventory management</p>
          <h1 className="mt-1 text-2xl font-semibold text-gray-900">Properties</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your property listings and publication status.</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
          <Plus size={17} /> Add property
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: 'Total properties', value: counts.total, icon: Building2 },
          { label: 'Published', value: counts.published, icon: CheckCircle2 },
          { label: 'Drafts', value: counts.draft, icon: Clock3 },
          { label: 'Featured', value: counts.featured, icon: Star },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-gray-500">{stat.label}</p>
                <Icon size={17} className="text-emerald-800" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 lg:flex-row">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by property, reference ID or location..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none">
              <option value="ALL">All statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <select value={purposeFilter} onChange={(e) => setPurposeFilter(e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none">
              <option value="ALL">Sale & rent</option>
              <option value="SALE">For sale</option>
              <option value="RENT">For rent</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-xs text-gray-500">
            Showing <strong className="text-gray-800">{filtered.length}</strong> of {items.length} properties
          </p>
          {(search || statusFilter !== 'ALL' || purposeFilter !== 'ALL') && (
            <button onClick={() => { setSearch(''); setStatusFilter('ALL'); setPurposeFilter('ALL') }} className="text-xs font-semibold text-emerald-800 hover:underline">
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">Loading properties...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="mx-auto text-gray-300" size={32} />
            <p className="mt-3 text-sm font-semibold text-gray-700">No properties found</p>
            <p className="mt-1 text-xs text-gray-400">Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Property</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Featured</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((property) => (
                  <tr key={property.id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          {property.images[0] ? (
                            <img src={property.images[0]} alt={property.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-gray-300"><ImagePlus size={20} /></div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[230px] truncate text-sm font-semibold text-gray-900">{property.title}</p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500"><MapPin size={12} /> {property.locality}, {property.city}</p>
                          <p className="mt-1 text-[10px] text-gray-400">{property.referenceId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-xs font-medium text-gray-700">
                        {property.propertyType.replace(/_/g, ' ')}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">{property.listingPurpose === 'SALE' ? 'For sale' : 'For rent'}</p>
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-800">
                      {formatPrice(property.price, property.listingPurpose)}
                    </td>
                    <td className="px-4 py-4"><StatusBadge status={property.status} /></td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => void toggleFeatured(property)}
                        title={property.isFeatured ? 'Remove from featured' : 'Mark as featured'}
                        className={`rounded-lg p-2 ${property.isFeatured ? 'bg-amber-50 text-amber-600' : 'text-gray-300 hover:bg-gray-100 hover:text-amber-500'}`}
                      >
                        <Star size={17} fill={property.isFeatured ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(property)} title="Edit" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-emerald-800">
                          <Pencil size={16} />
                        </button>
                        {property.status === 'PUBLISHED' ? (
                          <button onClick={() => void changeStatus(property, 'DRAFT')} title="Unpublish" className="rounded-lg p-2 text-gray-500 hover:bg-amber-50 hover:text-amber-700">
                            <Eye size={16} />
                          </button>
                        ) : (
                          <button onClick={() => void changeStatus(property, 'PUBLISHED')} title="Publish" className="rounded-lg p-2 text-gray-500 hover:bg-emerald-50 hover:text-emerald-700">
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                        {property.status !== 'ARCHIVED' && (
                          <button onClick={() => void changeStatus(property, 'ARCHIVED')} title="Archive" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
                            <Archive size={16} />
                          </button>
                        )}
                        <button onClick={() => void deleteProperty(property)} title="Delete" className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <PropertyModal
          property={editing}
          onClose={() => setModalOpen(false)}
          onSave={saveProperty}
        />
      )}
    </div>
  )
}
