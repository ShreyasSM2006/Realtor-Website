import { apiFetch } from './api'
import type { Property } from '../types'

export type ApiPropertyImage = {
  id: string
  storageKey: string
  imageUrl: string
  altText: string
  provider: string
  isPrimary: boolean
  displayOrder: number
}

export type ApiAmenity = {
  id: string
  name: string
  icon?: string | null
}

export type ApiLocation = {
  id: string
  slug: string
  locality: string
  city: string
  state: string
  country: string
  description?: string | null
  connectivity?: string | null
  propertyCount?: number
}

export type ApiProperty = {
  id: string
  referenceId: string
  slug: string
  title: string
  description: string
  highlights: string[]
  category: 'RESIDENTIAL' | 'COMMERCIAL' | 'LAND' | 'INDUSTRIAL'
  propertyType:
    | 'APARTMENT'
    | 'VILLA'
    | 'INDEPENDENT_HOUSE'
    | 'PLOT'
    | 'OFFICE'
    | 'SHOP'
    | 'SHOWROOM'
    | 'WAREHOUSE'
    | 'OTHER'
  listingPurpose: 'SALE' | 'RENT'
  availability: 'READY_TO_MOVE' | 'UNDER_CONSTRUCTION' | 'UPCOMING'
  furnishing: 'FURNISHED' | 'SEMI_FURNISHED' | 'UNFURNISHED' | null
  price: number | null
  priceLabel: string
  currency: string
  bedrooms: number | null
  bathrooms: number | null
  area: number | null
  areaUnit: string
  floorNumber: number | null
  totalFloors: number | null
  facing: string | null
  parkingSpaces: number | null
  parkingType: string | null
  address: string | null
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  isFeatured: boolean
  publishedAt: string | null
  archivedAt: string | null
  locationId: string
  location: ApiLocation
  images: ApiPropertyImage[]
  amenities: ApiAmenity[]
  createdAt: string
  updatedAt: string
}

export type PublicSiteSettings = {
  businessName: string
  representativeName: string
  businessEmail: string
  businessPhone: string
  whatsappNumber: string
  businessAddress: string
  businessHours: string
  showFeaturedProperties: boolean
  showTestimonials: boolean
  maintenanceMode: boolean
}

const TYPE_DISPLAY: Record<ApiProperty['propertyType'], string> = {
  APARTMENT: 'Apartment / Flat',
  VILLA: 'Villa / Independent House',
  INDEPENDENT_HOUSE: 'Villa / Independent House',
  PLOT: 'Plot / Land',
  OFFICE: 'Office',
  SHOP: 'Shop',
  SHOWROOM: 'Showroom',
  WAREHOUSE: 'Warehouse',
  OTHER: 'Other',
}

export const TYPE_TO_ENUM: Record<string, ApiProperty['propertyType']> = {
  'Apartment / Flat': 'APARTMENT',
  'Villa / Independent House': 'VILLA',
  'Plot / Land': 'PLOT',
  Office: 'OFFICE',
  'Commercial office': 'OFFICE',
  Shop: 'SHOP',
  'Shop / Retail': 'SHOP',
  Showroom: 'SHOWROOM',
  Warehouse: 'WAREHOUSE',
  Other: 'OTHER',
}

const FURNISHING_DISPLAY: Record<string, string> = {
  FURNISHED: 'Furnished',
  SEMI_FURNISHED: 'Semi-furnished',
  UNFURNISHED: 'Unfurnished',
}

const AVAILABILITY_DISPLAY: Record<string, string> = {
  READY_TO_MOVE: 'Ready to move',
  UNDER_CONSTRUCTION: 'Under construction',
  UPCOMING: 'Upcoming',
}

export function mapApiPropertyToPublic(p: ApiProperty): Property {
  const imageUrls = p.images
    .map((img) => img.imageUrl)
    .filter((u): u is string => Boolean(u))
  const primaryImage =
    imageUrls[0] ||
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1280&q=85'

  const floorText =
    p.floorNumber !== null && p.floorNumber !== undefined
      ? p.totalFloors
        ? `${p.floorNumber}${p.floorNumber === 0 ? ' (Ground)' : ''} of ${p.totalFloors}`
        : `Floor ${p.floorNumber}`
      : undefined

  const parkingText =
    p.parkingSpaces !== null && p.parkingSpaces !== undefined && p.parkingSpaces > 0
      ? `${p.parkingSpaces} ${p.parkingType || 'Parking'}`.trim()
      : p.parkingType || undefined

  return {
    id: p.referenceId,
    slug: p.slug,
    title: p.title,
    location: p.address || `${p.location.locality}, ${p.location.city}`,
    locality: p.location.slug || p.location.locality.toLowerCase().replace(/\s+/g, '-'),
    listingType: p.listingPurpose === 'RENT' ? 'RENT' : 'BUY',
    category: p.category === 'COMMERCIAL' ? 'Commercial' : 'Residential',
    type: TYPE_DISPLAY[p.propertyType] || 'Property',
    price: p.price ?? 0,
    priceLabel: p.priceLabel,
    bhk: p.bedrooms ?? 0,
    area: p.area ?? 0,
    bathrooms: p.bathrooms ?? 0,
    furnishing: (p.furnishing && FURNISHING_DISPLAY[p.furnishing]) || 'Not specified',
    possession: AVAILABILITY_DISPLAY[p.availability] || 'Ready to move',
    floor: floorText,
    facing: p.facing || undefined,
    parking: parkingText,
    highlights: p.highlights || [],
    amenities: p.amenities.map((a) => a.name),
    image: primaryImage,
    images: imageUrls.length > 0 ? imageUrls : [primaryImage],
    description: p.description,
    neighbourhoodNote: p.location.description || undefined,
    featured: p.isFeatured,
    date: (p.publishedAt || p.createdAt).slice(0, 10),
    status: 'AVAILABLE',
  }
}

export interface PropertyQuery {
  search?: string
  listingType?: string
  category?: string
  type?: string
  location?: string[]
  bhk?: string[]
  minPrice?: string
  maxPrice?: string
  minArea?: string
  maxArea?: string
  furnishing?: string
  possession?: string
  amenities?: string[]
  sort?: string
  featured?: boolean
  page?: number
  limit?: number
}

export const publicService = {
  async getProperties(query: PropertyQuery = {}) {
    const p = new URLSearchParams()
    if (query.search?.trim()) p.set('search', query.search.trim())
    if (query.listingType === 'BUY') p.set('listingPurpose', 'SALE')
    if (query.listingType === 'RENT') p.set('listingPurpose', 'RENT')
    if (query.category) p.set('category', query.category.toUpperCase())
    if (query.type) p.set('propertyType', TYPE_TO_ENUM[query.type] || query.type.toUpperCase())
    if (query.location?.length) p.set('location', query.location.join(','))
    if (query.bhk?.length) p.set('bedrooms', query.bhk.join(','))
    if (query.minPrice) p.set('minPrice', query.minPrice)
    if (query.maxPrice) p.set('maxPrice', query.maxPrice)
    if (query.minArea) p.set('minArea', query.minArea)
    if (query.maxArea) p.set('maxArea', query.maxArea)
    if (query.furnishing) {
      const fMap: Record<string, string> = {
        Furnished: 'FURNISHED',
        'Semi-furnished': 'SEMI_FURNISHED',
        Unfurnished: 'UNFURNISHED',
      }
      p.set('furnishing', fMap[query.furnishing] || query.furnishing.toUpperCase())
    }
    if (query.possession) {
      const aMap: Record<string, string> = {
        'Ready to move': 'READY_TO_MOVE',
        'Under construction': 'UNDER_CONSTRUCTION',
        Upcoming: 'UPCOMING',
      }
      p.set('availability', aMap[query.possession] || query.possession.toUpperCase())
    }
    if (query.amenities?.length) p.set('amenities', query.amenities.join(','))
    if (query.sort) p.set('sort', query.sort)
    if (query.featured) p.set('featured', 'true')
    if (query.page) p.set('page', String(query.page))
    if (query.limit) p.set('limit', String(query.limit))

    const qs = p.toString()
    const res = await apiFetch<{
      success: boolean
      data: ApiProperty[]
      pagination: { total: number; page: number; limit: number; totalPages: number }
    }>(`/api/properties${qs ? `?${qs}` : ''}`)

    return {
      items: res.data.map(mapApiPropertyToPublic),
      raw: res.data,
      pagination: res.pagination,
    }
  },

  async getPropertyBySlug(slug: string): Promise<{ item: Property; raw: ApiProperty }> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/properties/${encodeURIComponent(slug)}`
    )
    return { item: mapApiPropertyToPublic(res.data), raw: res.data }
  },

  async getRelatedProperties(slug: string): Promise<Property[]> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty[] }>(
      `/api/properties/${encodeURIComponent(slug)}/related`
    )
    return res.data.map(mapApiPropertyToPublic)
  },

  async getLocations(): Promise<ApiLocation[]> {
    const res = await apiFetch<{ success: boolean; data: ApiLocation[] }>('/api/locations')
    return res.data
  },

  async getAmenities(): Promise<ApiAmenity[]> {
    const res = await apiFetch<{ success: boolean; data: ApiAmenity[] }>('/api/amenities')
    return res.data
  },

  async getPublicSettings(): Promise<PublicSiteSettings> {
    const res = await apiFetch<{ success: boolean; data: PublicSiteSettings }>(
      '/api/settings/public'
    )
    return res.data
  },

  async submitInquiry(payload: {
    name: string
    email?: string
    phone: string
    topic?: string
    source?: string
    message?: string
    propertyId?: string
    propertyReference?: string
    website?: string
  }) {
    return apiFetch<{ success: boolean; message: string }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  async submitSiteVisit(payload: {
    customerName: string
    email?: string
    phone: string
    propertyId?: string
    propertyTitle?: string
    propertyReference?: string
    visitDate: string
    visitTime?: string
    message?: string
    website?: string
  }) {
    return apiFetch<{ success: boolean; message: string }>('/api/site-visits', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  async submitOwnerSubmission(payload: {
    ownerName: string
    email?: string
    phone: string
    propertyType: string
    propertyTitle?: string
    location: string
    category: string
    listingPurpose: string
    bedrooms?: number | null
    area?: number | null
    expectedPrice?: number | null
    ownershipStatus?: string
    timeline?: string
    details?: string
    website?: string
  }) {
    return apiFetch<{ success: boolean; message: string }>('/api/owner-submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}
