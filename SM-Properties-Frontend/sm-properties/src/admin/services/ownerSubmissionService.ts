import { apiFetch } from '../../services/api'
import type { ApiProperty } from '../../services/publicService'

export type SubmissionStatus = 'PENDING' | 'REVIEWED' | 'LISTED' | 'REJECTED'

export interface AdminOwnerSubmission {
  id: string
  ownerName: string
  email: string
  phone: string
  propertyType: string
  propertyTitle: string
  location: string
  category: 'RESIDENTIAL' | 'COMMERCIAL' | 'LAND' | 'INDUSTRIAL'
  listingPurpose: 'SALE' | 'RENT'
  furnishing: string
  bedrooms: number | null
  area: number | null
  expectedPrice: number | null
  ownershipStatus: string
  timeline: string
  details: string
  internalNotes: string
  convertedPropertyId: string | null
  status: SubmissionStatus
  createdAt: string
  updatedAt: string
}

export const ownerSubmissionService = {
  async getAll(): Promise<AdminOwnerSubmission[]> {
    const res = await apiFetch<{ success: boolean; data: AdminOwnerSubmission[] }>(
      '/api/admin/owner-submissions'
    )
    return res.data
  },

  async update(
    id: string,
    payload: { status?: SubmissionStatus; internalNotes?: string }
  ): Promise<AdminOwnerSubmission> {
    const res = await apiFetch<{ success: boolean; data: AdminOwnerSubmission }>(
      `/api/admin/owner-submissions/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    )
    return res.data
  },

  async convertToDraft(id: string): Promise<{
    property: ApiProperty
    submission: AdminOwnerSubmission
  }> {
    const res = await apiFetch<{
      success: boolean
      data: { property: ApiProperty; submission: AdminOwnerSubmission }
    }>(`/api/admin/owner-submissions/${id}/convert`, { method: 'POST' })
    return res.data
  },

  async delete(id: string): Promise<void> {
    await apiFetch(`/api/admin/owner-submissions/${id}`, { method: 'DELETE' })
  },
}
