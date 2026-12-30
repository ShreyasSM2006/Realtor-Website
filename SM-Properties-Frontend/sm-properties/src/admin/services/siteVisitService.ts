import { apiFetch } from '../../services/api'

export type SiteVisitStatus = 'REQUESTED' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'

export interface AdminSiteVisit {
  id: string
  customerName: string
  email: string
  phone: string
  propertyTitle: string
  propertyReference: string
  propertyId: string
  visitDate: string
  visitTime: string
  message: string
  status: SiteVisitStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export type SiteVisitInput = Omit<
  AdminSiteVisit,
  'id' | 'message' | 'createdAt' | 'updatedAt'
>

export const siteVisitService = {
  async getAll(): Promise<AdminSiteVisit[]> {
    const res = await apiFetch<{ success: boolean; data: AdminSiteVisit[] }>(
      '/api/admin/site-visits'
    )
    return res.data
  },

  async create(input: SiteVisitInput): Promise<AdminSiteVisit> {
    const res = await apiFetch<{ success: boolean; data: AdminSiteVisit }>(
      '/api/admin/site-visits',
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    )
    return res.data
  },

  async update(id: string, input: SiteVisitInput): Promise<AdminSiteVisit> {
    const res = await apiFetch<{ success: boolean; data: AdminSiteVisit }>(
      `/api/admin/site-visits/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(input),
      }
    )
    return res.data
  },

  async updateStatus(id: string, status: SiteVisitStatus): Promise<AdminSiteVisit> {
    const res = await apiFetch<{ success: boolean; data: AdminSiteVisit }>(
      `/api/admin/site-visits/${id}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    )
    return res.data
  },

  async delete(id: string): Promise<void> {
    await apiFetch(`/api/admin/site-visits/${id}`, { method: 'DELETE' })
  },
}
