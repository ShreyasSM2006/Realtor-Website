import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Star,
  Building2,
  MapPin,
  X,
  Eye,
  Archive,
  CheckCircle2,
  Clock3,
  ImagePlus,
  Upload,
  ArrowLeft,
  ArrowRight,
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
import { allAmenities } from '../../data'

const emptyForm: PropertyInput = {
  referenceId: '',
  slug: '',
  title: '',
  description: '',
  highlights: [],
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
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
  storageMode,
  onClose,
  onSaved,
}: {
  property: AdminProperty | null
  storageMode: string
  onClose: () => void
  onSaved: () => Promise<void>
}) {
  const [currentProp, setCurrentProp] = useState<AdminProperty | null>(property)
  const [form, setForm] = useState<PropertyInput>(
    property
      ? {
          referenceId: property.referenceId,
          slug: property.slug,
          title: property.title,
          description: property.description,
          highlights: property.highlights || [],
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
  const [highlightsText, setHighlightsText] = useState(
    (property?.highlights || []).join('\n')
  )
  const [newImageUrl, setNewImageUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement | null>(null)

  const set = <K extends keyof PropertyInput>(key: K, value: PropertyInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const toggleAmenity = (name: string) => {
    setForm((cur) => ({
      ...cur,
      amenities: cur.amenities.includes(name)
        ? cur.amenities.filter((a) => a !== name)
        : [...cur.amenities, name],
    }))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (!form.title.trim() || form.description.trim().length < 10) {
      setError('Please enter a property title and description (at least 10 characters).')
      return
    }
    if (!form.locality.trim() || !form.city.trim() || !form.state.trim()) {
      setError('Please complete the property location.')
      return
    }

    const payload: PropertyInput = {
      ...form,
      highlights: highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    }

    setSaving(true)
    try {
      if (currentProp) {
        await propertyService.update(currentProp.id, payload)
      } else {
        await propertyService.create(payload)
      }
      await onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save property.')
    } finally {
      setSaving(false)
    }
  }

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !currentProp) return
    setUploading(true)
    setError('')
    try {
      const updated = await propertyService.uploadImages(
        currentProp.id,
        Array.from(files)
      )
      setCurrentProp(updated)
      await onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleAddImageUrl = async () => {
    const trimmed = newImageUrl.trim()
    if (!trimmed) return
    setError('')
    if (!currentProp) {
      set('images', [...form.images, trimmed])
      setNewImageUrl('')
      return
    }
    setUploading(true)
    try {
      const updated = await propertyService.addImageUrl(currentProp.id, trimmed)
      setCurrentProp(updated)
      setNewImageUrl('')
      await onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add image URL.')
    } finally {
      setUploading(false)
    }
  }

  const handleSetPrimary = async (imageId: string) => {
    if (!currentProp) return
    try {
      const updated = await propertyService.setPrimaryImage(currentProp.id, imageId)
      setCurrentProp(updated)
      await onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not set primary image.')
    }
  }

  const handleDeleteImage = async (imageId: string) => {
    if (!currentProp) return
    try {
      const updated = await propertyService.deleteImage(currentProp.id, imageId)
      setCurrentProp(updated)
      await onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete image.')
    }
  }

  const handleMoveImage = async (index: number, dir: -1 | 1) => {
    if (!currentProp) return
    const list = [...currentProp.imageRecords]
    const target = index + dir
    if (target < 0 || target >= list.length) return
    const temp = list[index]
    const other = list[target]
    if (!temp || !other) return
    list[index] = other
    list[target] = temp
    try {
      const updated = await propertyService.reorderImages(
        currentProp.id,
        list.map((i) => i.id)
      )
      setCurrentProp(updated)
      await onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reorder images.')
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-3 py-8 sm:p-6">
      <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {currentProp ? 'Edit property' : 'Add new property'}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Saved directly to Neon PostgreSQL · Media mode: <strong>{storageMode}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="max-h-[78vh] space-y-7 overflow-y-auto p-5 sm:p-7">
          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Basic information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Property title *">
                <input
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="e.g. Serene Heights Residence"
                />
              </Field>
              <Field label="Reference ID">
                <input
                  className={inputClass}
                  value={form.referenceId}
                  onChange={(e) => set('referenceId', e.target.value)}
                  placeholder="Auto-generated if blank"
                />
              </Field>
              <Field label="Slug">
                <input
                  className={inputClass}
                  value={form.slug}
                  onChange={(e) => set('slug', e.target.value)}
                  placeholder="Auto-generated if blank"
                />
              </Field>
              <Field label="Listing purpose">
                <select
                  className={inputClass}
                  value={form.listingPurpose}
                  onChange={(e) => set('listingPurpose', e.target.value as ListingPurpose)}
                >
                  <option value="SALE">For sale</option>
                  <option value="RENT">For rent</option>
                </select>
              </Field>
              <Field label="Category">
                <select
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => set('category', e.target.value as PropertyCategory)}
                >
                  <option value="RESIDENTIAL">Residential</option>
                  <option value="COMMERCIAL">Commercial</option>
                  <option value="LAND">Land</option>
                  <option value="INDUSTRIAL">Industrial</option>
                </select>
              </Field>
              <Field label="Property type">
                <select
                  className={inputClass}
                  value={form.propertyType}
                  onChange={(e) => set('propertyType', e.target.value as PropertyType)}
                >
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
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.price ?? ''}
                  onChange={(e) =>
                    set('price', e.target.value === '' ? null : Number(e.target.value))
                  }
                />
              </Field>
              <Field label="Availability">
                <select
                  className={inputClass}
                  value={form.availability}
                  onChange={(e) => set('availability', e.target.value as Availability)}
                >
                  <option value="READY_TO_MOVE">Ready to move</option>
                  <option value="UNDER_CONSTRUCTION">Under construction</option>
                  <option value="UPCOMING">Upcoming</option>
                </select>
              </Field>
              <Field label="Furnishing">
                <select
                  className={inputClass}
                  value={form.furnishing}
                  onChange={(e) => set('furnishing', e.target.value as Furnishing | '')}
                >
                  <option value="UNFURNISHED">Unfurnished</option>
                  <option value="SEMI_FURNISHED">Semi furnished</option>
                  <option value="FURNISHED">Furnished</option>
                  <option value="">Not specified</option>
                </select>
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Description *">
                <textarea
                  rows={4}
                  className={inputClass}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Key highlights (one per line)">
                <textarea
                  rows={3}
                  className={inputClass}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder="Cross-ventilated living deck&#10;Close to township retail"
                />
              </Field>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Location</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Locality *">
                <input
                  className={inputClass}
                  value={form.locality}
                  onChange={(e) => set('locality', e.target.value)}
                  placeholder="e.g. Hiranandani Estate"
                />
              </Field>
              <Field label="City *">
                <input
                  className={inputClass}
                  value={form.city}
                  onChange={(e) => set('city', e.target.value)}
                />
              </Field>
              <Field label="State *">
                <input
                  className={inputClass}
                  value={form.state}
                  onChange={(e) => set('state', e.target.value)}
                />
              </Field>
              <Field label="Country">
                <input
                  className={inputClass}
                  value={form.country}
                  onChange={(e) => set('country', e.target.value)}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Display address">
                  <input
                    className={inputClass}
                    value={form.address}
                    onChange={(e) => set('address', e.target.value)}
                    placeholder="Building, street, locality, Thane"
                  />
                </Field>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Specifications</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Bedrooms">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.bedrooms ?? ''}
                  onChange={(e) =>
                    set('bedrooms', e.target.value === '' ? null : Number(e.target.value))
                  }
                />
              </Field>
              <Field label="Bathrooms">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.bathrooms ?? ''}
                  onChange={(e) =>
                    set('bathrooms', e.target.value === '' ? null : Number(e.target.value))
                  }
                />
              </Field>
              <Field label="Area">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.area ?? ''}
                  onChange={(e) =>
                    set('area', e.target.value === '' ? null : Number(e.target.value))
                  }
                />
              </Field>
              <Field label="Area unit">
                <select
                  className={inputClass}
                  value={form.areaUnit}
                  onChange={(e) => set('areaUnit', e.target.value)}
                >
                  <option value="SQ_FT">Sq. ft.</option>
                  <option value="SQ_M">Sq. m.</option>
                  <option value="ACRE">Acre</option>
                  <option value="HECTARE">Hectare</option>
                </select>
              </Field>
              <Field label="Floor number">
                <input
                  type="number"
                  className={inputClass}
                  value={form.floorNumber ?? ''}
                  onChange={(e) =>
                    set(
                      'floorNumber',
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                />
              </Field>
              <Field label="Total floors">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.totalFloors ?? ''}
                  onChange={(e) =>
                    set(
                      'totalFloors',
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                />
              </Field>
              <Field label="Facing">
                <input
                  className={inputClass}
                  value={form.facing}
                  onChange={(e) => set('facing', e.target.value)}
                />
              </Field>
              <Field label="Parking spaces">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.parkingSpaces ?? ''}
                  onChange={(e) =>
                    set(
                      'parkingSpaces',
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                />
              </Field>
              <Field label="Parking type">
                <input
                  className={inputClass}
                  value={form.parkingType}
                  onChange={(e) => set('parkingType', e.target.value)}
                />
              </Field>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-bold text-gray-900">Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {allAmenities.map((name) => (
                <label
                  key={name}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={form.amenities.includes(name)}
                    onChange={() => toggleAmenity(name)}
                    className="accent-emerald-800"
                  />
                  {name}
                </label>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-bold text-gray-900">
              Images & Media Management
            </h3>

            {/* Add URL */}
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Paste HTTPS image URL..."
                className={inputClass}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => void handleAddImageUrl()}
                className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 whitespace-nowrap"
              >
                + Add URL
              </button>
            </div>

            {/* File Upload (available after creating property) */}
            {currentProp ? (
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  onChange={(e) => void handleFileUpload(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#172b24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#29483a] disabled:opacity-60"
                >
                  <Upload size={14} />
                  {uploading ? 'Uploading...' : 'Upload Image Files'}
                </button>
                <span className="text-xs text-gray-500">
                  JPG, PNG, WebP or AVIF · max 8 MB each · stored via {storageMode}
                </span>
              </div>
            ) : (
              <p className="mb-3 text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg">
                Save this property first to upload local image files, or add HTTPS image URLs above.
              </p>
            )}

            {/* Existing managed images */}
            {currentProp ? (
              currentProp.imageRecords.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {currentProp.imageRecords.map((img, idx) => (
                    <div
                      key={img.id}
                      className={`overflow-hidden rounded-lg border ${
                        img.isPrimary ? 'border-emerald-700 ring-1 ring-emerald-700' : 'border-gray-200'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-gray-100 relative">
                        <img
                          src={img.imageUrl}
                          alt={img.altText}
                          className="h-full w-full object-cover"
                        />
                        {img.isPrimary && (
                          <span className="absolute top-1.5 left-1.5 rounded bg-emerald-800 px-2 py-0.5 text-[10px] font-bold text-white">
                            COVER
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1 bg-gray-50 px-2 py-1.5">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => void handleMoveImage(idx, -1)}
                            title="Move left"
                            className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                          >
                            <ArrowLeft size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === currentProp.imageRecords.length - 1}
                            onClick={() => void handleMoveImage(idx, 1)}
                            title="Move right"
                            className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                          >
                            <ArrowRight size={13} />
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          {!img.isPrimary && (
                            <button
                              type="button"
                              onClick={() => void handleSetPrimary(img.id)}
                              title="Set as cover"
                              className="text-[10px] font-semibold text-emerald-800 hover:underline px-1"
                            >
                              Cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDeleteImage(img.id)}
                            title="Delete image"
                            className="p-1 text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-400">
                  <ImagePlus size={16} /> No images added yet.
                </div>
              )
            ) : (
              form.images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {form.images.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative aspect-square overflow-hidden rounded-lg bg-gray-100"
                    >
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          set(
                            'images',
                            form.images.filter((_, i) => i !== idx)
                          )
                        }
                        className="absolute top-1 right-1 rounded-full bg-white/90 p-1 text-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}
          </section>

          <section className="rounded-xl bg-gray-50 p-4">
            <h3 className="mb-4 text-sm font-bold text-gray-900">Publishing settings</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Listing status">
                <select
                  className={inputClass}
                  value={form.status}
                  onChange={(e) => set('status', e.target.value as PropertyStatus)}
                >
                  <option value="DRAFT">Draft (hidden from public)</option>
                  <option value="PUBLISHED">Published (live on website)</option>
                  <option value="ARCHIVED">Archived (hidden from public)</option>
                </select>
              </Field>
              <label className="flex cursor-pointer items-center gap-3 self-end rounded-lg border border-gray-200 bg-white p-3">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => set('isFeatured', e.target.checked)}
                  className="h-4 w-4 accent-emerald-700"
                />
                <span className="text-sm font-medium text-gray-700">
                  Feature this property
                </span>
              </label>
            </div>
          </section>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              disabled={saving}
              type="submit"
              className="rounded-lg bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving ? 'Saving...' : currentProp ? 'Save changes' : 'Create property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function PropertiesPageAdmin() {
  const [items, setItems] = useState<AdminProperty[]>([])
  const [storageMode, setStorageMode] = useState('LOCAL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [purposeFilter, setPurposeFilter] = useState('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminProperty | null>(null)

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await propertyService.getAllWithMeta()
      setItems(res.items)
      setStorageMode(res.storageMode)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load properties.')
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
      const matchesPurpose =
        purposeFilter === 'ALL' || property.listingPurpose === purposeFilter
      return matchesSearch && matchesStatus && matchesPurpose
    })
  }, [items, search, statusFilter, purposeFilter])

  const counts = {
    total: items.length,
    published: items.filter((item) => item.status === 'PUBLISHED').length,
    draft: items.filter((item) => item.status === 'DRAFT').length,
    featured: items.filter((item) => item.isFeatured).length,
  }

  const deleteProperty = async (property: AdminProperty) => {
    if (!window.confirm(`Delete "${property.title}"? This action cannot be undone.`))
      return
    try {
      await propertyService.delete(property.id)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete property.')
    }
  }

  const changeStatus = async (property: AdminProperty, status: PropertyStatus) => {
    try {
      await propertyService.updateStatus(property.id, status)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.')
    }
  }

  const toggleFeatured = async (property: AdminProperty) => {
    try {
      await propertyService.toggleFeatured(property.id, !property.isFeatured)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update featured flag.')
    }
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
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            Inventory management
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-gray-900">Properties</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage database-backed property listings, images, and publication status.
          </p>
        </div>
        <button
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus size={17} /> Add property
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: 'Total properties', value: counts.total, icon: Building2 },
          { label: 'Published', value: counts.published, icon: CheckCircle2 },
          { label: 'Drafts', value: counts.draft, icon: Clock3 },
          { label: 'Featured', value: counts.featured, icon: Star },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
            >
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
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by property, reference ID or location..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none"
            >
              <option value="ALL">All statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <select
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none"
            >
              <option value="ALL">Sale & rent</option>
              <option value="SALE">For sale</option>
              <option value="RENT">For rent</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-xs text-gray-500">
            Showing <strong className="text-gray-800">{filtered.length}</strong> of{' '}
            {items.length} properties
          </p>
          {(search || statusFilter !== 'ALL' || purposeFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearch('')
                setStatusFilter('ALL')
                setPurposeFilter('ALL')
              }}
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading properties...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="mx-auto text-gray-300" size={32} />
            <p className="mt-3 text-sm font-semibold text-gray-700">No properties found</p>
            <p className="mt-1 text-xs text-gray-400">
              Try changing your search or filters.
            </p>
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
                            <img
                              src={property.images[0]}
                              alt={property.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-gray-300">
                              <ImagePlus size={20} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[230px] truncate text-sm font-semibold text-gray-900">
                            {property.title}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <MapPin size={12} /> {property.locality}, {property.city}
                          </p>
                          <p className="mt-1 text-[10px] text-gray-400">
                            {property.referenceId} · {property.imageRecords.length} photo(s)
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-xs font-medium text-gray-700">
                        {property.propertyType.replace(/_/g, ' ')}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {property.listingPurpose === 'SALE' ? 'For sale' : 'For rent'}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-800">
                      {formatPrice(property.price, property.listingPurpose)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={property.status} />
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => void toggleFeatured(property)}
                        title={
                          property.isFeatured ? 'Remove from featured' : 'Mark as featured'
                        }
                        className={`rounded-lg p-2 ${
                          property.isFeatured
                            ? 'bg-amber-50 text-amber-600'
                            : 'text-gray-300 hover:bg-gray-100 hover:text-amber-500'
                        }`}
                      >
                        <Star
                          size={17}
                          fill={property.isFeatured ? 'currentColor' : 'none'}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditing(property)
                            setModalOpen(true)
                          }}
                          title="Edit"
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-emerald-800"
                        >
                          <Pencil size={16} />
                        </button>
                        {property.status === 'PUBLISHED' ? (
                          <button
                            onClick={() => void changeStatus(property, 'DRAFT')}
                            title="Unpublish"
                            className="rounded-lg p-2 text-gray-500 hover:bg-amber-50 hover:text-amber-700"
                          >
                            <Eye size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() => void changeStatus(property, 'PUBLISHED')}
                            title="Publish"
                            className="rounded-lg p-2 text-gray-500 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                        {property.status !== 'ARCHIVED' && (
                          <button
                            onClick={() => void changeStatus(property, 'ARCHIVED')}
                            title="Archive"
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                          >
                            <Archive size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => void deleteProperty(property)}
                          title="Delete"
                          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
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
          storageMode={storageMode}
          onClose={() => setModalOpen(false)}
          onSaved={refresh}
        />
      )}
    </div>
  )
}
