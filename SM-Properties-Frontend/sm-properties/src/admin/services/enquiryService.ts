import { apiFetch } from '../../services/api'

export type EnquiryStatus = 'NEW' | 'CONTACTED' | 'CLOSED'

export interface AdminEnquiry {
  id: string
  name: string
  email: string
  phone: string
  topic: string
  source: string
  message: string
  internalNotes: string
  status: EnquiryStatus
  propertyId: string | null
  propertyTitle: string
  propertyReference: string
  createdAt: string
  updatedAt: string
}

export const enquiryService = {
  async getAll(): Promise<AdminEnquiry[]> {
    const res = await apiFetch<{ success: boolean; data: AdminEnquiry[] }>(
      '/api/admin/inquiries'
    )
    return res.data
  },

  async update(
    id: string,
    payload: { status?: EnquiryStatus; internalNotes?: string }
  ): Promise<AdminEnquiry> {
    const res = await apiFetch<{ success: boolean; data: AdminEnquiry }>(
      `/api/admin/inquiries/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    )
    return res.data
  },

  async delete(id: string): Promise<void> {
    await apiFetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
  },
}
