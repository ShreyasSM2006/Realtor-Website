
import { properties as publicProperties } from '../../data'

export type PropertyCategory =
  | 'RESIDENTIAL'
  | 'COMMERCIAL'
  | 'LAND'
  | 'INDUSTRIAL'

export type PropertyType =
  | 'APARTMENT'
  | 'VILLA'
  | 'INDEPENDENT_HOUSE'
  | 'PLOT'
  | 'OFFICE'
  | 'SHOP'
  | 'SHOWROOM'
  | 'WAREHOUSE'
  | 'OTHER'

export type ListingPurpose = 'SALE' | 'RENT'
export type Availability =
  | 'READY_TO_MOVE'
  | 'UNDER_CONSTRUCTION'
  | 'UPCOMING'
export type Furnishing =
  | 'FURNISHED'
  | 'SEMI_FURNISHED'
  | 'UNFURNISHED'
export type PropertyStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

export interface AdminProperty {
  id: string
  referenceId: string
  slug: string
  title: string
  description: string
  category: PropertyCategory
  propertyType: PropertyType
  listingPurpose: ListingPurpose
  availability: Availability
  furnishing: Furnishing | ''
  price: number | null
  bedrooms: number | null
  bathrooms: number | null
  area: number | null
  areaUnit: string
  floorNumber: number | null
  totalFloors: number | null
  facing: string
  parkingSpaces: number | null
  parkingType: string
  address: string
  locality: string
  city: string
  state: string
  country: string
  status: PropertyStatus
  isFeatured: boolean
  images: string[]
  amenities: string[]
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = 'sm_admin_properties_v1'

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function mapPublicProperty(property: (typeof publicProperties)[number], index: number): AdminProperty {
  const locationParts = property.location.split(',').map((part) => part.trim())

  const typeMap: Record<string, PropertyType> = {
    'Apartment / Flat': 'APARTMENT',
    'Villa / Independent House': 'VILLA',
    Villa: 'VILLA',
    Office: 'OFFICE',
    Shop: 'SHOP',
    'Plot / Land': 'PLOT',
  }

  return {
    id: property.id,
    referenceId: property.id,
    slug: property.slug,
    title: property.title,
    description: property.description,
    category: property.category.toUpperCase() as PropertyCategory,
    propertyType: typeMap[property.type] ?? 'OTHER',
    listingPurpose: property.listingType === 'RENT' ? 'RENT' : 'SALE',
    availability: property.possession.toLowerCase().includes('under construction')
      ? 'UNDER_CONSTRUCTION'
      : 'READY_TO_MOVE',
    furnishing: property.furnishing.toLowerCase().includes('semi')
      ? 'SEMI_FURNISHED'
      : property.furnishing.toLowerCase().includes('unfurnished')
        ? 'UNFURNISHED'
        : 'FURNISHED',
    price: property.price,
    bedrooms: property.bhk || null,
    bathrooms: property.bathrooms || null,
    area: property.area,
    areaUnit: 'SQ_FT',
    floorNumber: null,
    totalFloors: null,
    facing: property.facing ?? '',
    parkingSpaces: null,
    parkingType: property.parking ?? '',
    address: property.location,
    locality: locationParts[0] ?? property.locality,
    city: 'Thane',
    state: 'Maharashtra',
    country: 'India',
    status: 'PUBLISHED',
    isFeatured: Boolean(property.featured),
    images: property.images?.length ? property.images : [property.image],
    amenities: property.amenities ?? [],
    createdAt: property.date || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function getSeedProperties(): AdminProperty[] {
  return publicProperties.map(mapPublicProperty)
}

function readProperties(): AdminProperty[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as AdminProperty[]
  } catch {
    console.error('Could not read saved admin properties.')
  }

  const initial = getSeedProperties()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
  return initial
}

function saveProperties(items: AdminProperty[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export type PropertyInput = Omit<
  AdminProperty,
  'id' | 'createdAt' | 'updatedAt'
>

export const propertyService = {
  async getAll(): Promise<AdminProperty[]> {
    return readProperties().sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
  },

  async getById(id: string): Promise<AdminProperty | undefined> {
    return readProperties().find((property) => property.id === id)
  },

  async create(input: PropertyInput): Promise<AdminProperty> {
    const items = readProperties()
    const now = new Date().toISOString()

    const property: AdminProperty = {
      ...input,
      id: `SM${String(Date.now()).slice(-7)}`,
      referenceId: input.referenceId.trim() || `SM${String(Date.now()).slice(-7)}`,
      slug: input.slug.trim() || slugify(input.title),
      createdAt: now,
      updatedAt: now,
    }

    items.unshift(property)
    saveProperties(items)
    return property
  },

  async update(id: string, input: PropertyInput): Promise<AdminProperty> {
    const items = readProperties()
    const index = items.findIndex((property) => property.id === id)

    if (index === -1) throw new Error('Property not found.')

    const updated: AdminProperty = {
      ...items[index],
      ...input,
      slug: input.slug.trim() || slugify(input.title),
      updatedAt: new Date().toISOString(),
    }

    items[index] = updated
    saveProperties(items)
    return updated
  },

  async delete(id: string): Promise<void> {
    saveProperties(readProperties().filter((property) => property.id !== id))
  },

  async updateStatus(id: string, status: PropertyStatus): Promise<void> {
    const items = readProperties()
    const property = items.find((item) => item.id === id)
    if (!property) throw new Error('Property not found.')

    property.status = status
    property.updatedAt = new Date().toISOString()
    saveProperties(items)
  },

  async toggleFeatured(id: string): Promise<void> {
    const items = readProperties()
    const property = items.find((item) => item.id === id)
    if (!property) throw new Error('Property not found.')

    property.isFeatured = !property.isFeatured
    property.updatedAt = new Date().toISOString()
    saveProperties(items)
  },
}
