import { apiFetch } from '../../services/api'

export interface DashboardData {
  stats: {
    totalProperties: number
    publishedProperties: number
    draftProperties: number
    archivedProperties: number
    featuredProperties: number
    totalInquiries: number
    newInquiries: number
    totalSubmissions: number
    pendingSubmissions: number
    totalVisits: number
    pendingVisits: number
  }
  storageMode: 'CLOUDINARY' | 'LOCAL'
  recentActivity: {
    id: string
    name: string
    type: string
    property: string
    status: string
    createdAt: string
    href: string
  }[]
}

export interface SiteSettingsRecord {
  id: string
  businessName: string
  representativeName: string
  businessEmail: string
  businessPhone: string
  whatsappNumber: string
  businessAddress: string
  businessHours: string
  notifyEnquiries: boolean
  notifySiteVisits: boolean
  notifyOwnerSubmissions: boolean
  showFeaturedProperties: boolean
  showTestimonials: boolean
  maintenanceMode: boolean
  updatedAt: string
}

export const dashboardService = {
  async getOverview(): Promise<DashboardData> {
    const res = await apiFetch<{ success: boolean; data: DashboardData }>(
      '/api/admin/dashboard'
    )
    return res.data
  },

  async getSettings(): Promise<SiteSettingsRecord> {
    const res = await apiFetch<{ success: boolean; data: SiteSettingsRecord }>(
      '/api/admin/settings'
    )
    return res.data
  },

  async saveSettings(
    payload: Partial<Omit<SiteSettingsRecord, 'id' | 'updatedAt'>>
  ): Promise<SiteSettingsRecord> {
    const res = await apiFetch<{ success: boolean; data: SiteSettingsRecord }>(
      '/api/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    )
    return res.data
  },
}
