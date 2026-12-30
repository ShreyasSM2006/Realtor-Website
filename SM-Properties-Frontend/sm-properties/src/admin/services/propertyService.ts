import { apiFetch } from '../../services/api'
import type { ApiProperty, ApiPropertyImage } from '../../services/publicService'

export type PropertyCategory = 'RESIDENTIAL' | 'COMMERCIAL' | 'LAND' | 'INDUSTRIAL'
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
export type Availability = 'READY_TO_MOVE' | 'UNDER_CONSTRUCTION' | 'UPCOMING'
export type Furnishing = 'FURNISHED' | 'SEMI_FURNISHED' | 'UNFURNISHED'
export type PropertyStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

export interface AdminProperty {
  id: string
  referenceId: string
  slug: string
  title: string
  description: string
  highlights: string[]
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
  imageRecords: ApiPropertyImage[]
  amenities: string[]
  createdAt: string
  updatedAt: string
}

export type PropertyInput = Omit<AdminProperty, 'id' | 'imageRecords' | 'createdAt' | 'updatedAt'>

export function mapApiToAdminProperty(p: ApiProperty): AdminProperty {
  return {
    id: p.id,
    referenceId: p.referenceId,
    slug: p.slug,
    title: p.title,
    description: p.description,
    highlights: p.highlights || [],
    category: p.category,
    propertyType: p.propertyType,
    listingPurpose: p.listingPurpose,
    availability: p.availability,
    furnishing: p.furnishing || '',
    price: p.price,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    area: p.area,
    areaUnit: p.areaUnit,
    floorNumber: p.floorNumber,
    totalFloors: p.totalFloors,
    facing: p.facing || '',
    parkingSpaces: p.parkingSpaces,
    parkingType: p.parkingType || '',
    address: p.address || '',
    locality: p.location.locality,
    city: p.location.city,
    state: p.location.state,
    country: p.location.country,
    status: p.status,
    isFeatured: p.isFeatured,
    images: p.images.map((i) => i.imageUrl).filter(Boolean),
    imageRecords: p.images,
    amenities: p.amenities.map((a) => a.name),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }
}

function toPayload(input: PropertyInput) {
  return {
    referenceId: input.referenceId || undefined,
    slug: input.slug || undefined,
    title: input.title,
    description: input.description,
    highlights: input.highlights,
    category: input.category,
    propertyType: input.propertyType,
    listingPurpose: input.listingPurpose,
    availability: input.availability,
    furnishing: input.furnishing || null,
    price: input.price,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    area: input.area,
    areaUnit: input.areaUnit,
    floorNumber: input.floorNumber,
    totalFloors: input.totalFloors,
    facing: input.facing || null,
    parkingSpaces: input.parkingSpaces,
    parkingType: input.parkingType || null,
    address: input.address || null,
    locality: input.locality,
    city: input.city,
    state: input.state,
    country: input.country,
    status: input.status,
    isFeatured: input.isFeatured,
    amenities: input.amenities,
    imageUrls: input.images,
  }
}

export const propertyService = {
  async getAll(): Promise<AdminProperty[]> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty[] }>(
      '/api/admin/properties'
    )
    return res.data.map(mapApiToAdminProperty)
  },

  async getAllWithMeta(): Promise<{ items: AdminProperty[]; storageMode: string }> {
    const res = await apiFetch<{
      success: boolean
      storageMode: string
      data: ApiProperty[]
    }>('/api/admin/properties')
    return {
      items: res.data.map(mapApiToAdminProperty),
      storageMode: res.storageMode,
    }
  },

  async getById(id: string): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}`
    )
    return mapApiToAdminProperty(res.data)
  },

  async create(input: PropertyInput): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      '/api/admin/properties',
      {
        method: 'POST',
        body: JSON.stringify(toPayload(input)),
      }
    )
    return mapApiToAdminProperty(res.data)
  },

  async update(id: string, input: PropertyInput): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify({ ...toPayload(input), imageUrls: undefined }),
      }
    )
    return mapApiToAdminProperty(res.data)
  },

  async delete(id: string): Promise<void> {
    await apiFetch(`/api/admin/properties/${id}`, { method: 'DELETE' })
  },

  async updateStatus(id: string, status: PropertyStatus): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    )
    return mapApiToAdminProperty(res.data)
  },

  async toggleFeatured(id: string, nextValue?: boolean): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}/featured`,
      {
        method: 'PATCH',
        body: JSON.stringify(nextValue !== undefined ? { isFeatured: nextValue } : {}),
      }
    )
    return mapApiToAdminProperty(res.data)
  },

  async uploadImages(id: string, files: File[]): Promise<AdminProperty> {
    const fd = new FormData()
    files.forEach((file) => fd.append('images', file))
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}/images/upload`,
      { method: 'POST', body: fd }
    )
    return mapApiToAdminProperty(res.data)
  },

  async addImageUrl(id: string, imageUrl: string, isPrimary = false): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}/images/url`,
      {
        method: 'POST',
        body: JSON.stringify({ imageUrl, isPrimary }),
      }
    )
    return mapApiToAdminProperty(res.data)
  },

  async setPrimaryImage(id: string, imageId: string): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}/images/${imageId}/primary`,
      { method: 'PATCH' }
    )
    return mapApiToAdminProperty(res.data)
  },

  async reorderImages(id: string, orderedIds: string[]): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}/images/reorder`,
      {
        method: 'PATCH',
        body: JSON.stringify({ orderedIds }),
      }
    )
    return mapApiToAdminProperty(res.data)
  },

  async deleteImage(id: string, imageId: string): Promise<AdminProperty> {
    const res = await apiFetch<{ success: boolean; data: ApiProperty }>(
      `/api/admin/properties/${id}/images/${imageId}`,
      { method: 'DELETE' }
    )
    return mapApiToAdminProperty(res.data)
  },
}
