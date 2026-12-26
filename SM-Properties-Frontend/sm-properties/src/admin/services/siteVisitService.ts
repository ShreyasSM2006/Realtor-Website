
export type SiteVisitStatus =
  | 'REQUESTED'
  | 'SCHEDULED'
  | 'COMPLETED'
  | 'CANCELLED'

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
  status: SiteVisitStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export type SiteVisitInput = Omit<
  AdminSiteVisit,
  'id' | 'createdAt' | 'updatedAt'
>

const STORAGE_KEY = 'sm_admin_site_visits_v1'

const demoVisits: AdminSiteVisit[] = [
  {
    id: 'VIS001',
    customerName: 'Rahul Sharma',
    email: 'rahul.sharma@example.com',
    phone: '+91 98765 43210',
    propertyTitle: 'Luxury 3 BHK Apartment',
    propertyReference: 'SM001',
    propertyId: 'SM001',
    visitDate: '2026-12-28',
    visitTime: '11:00',
    status: 'SCHEDULED',
    notes: 'Customer prefers a morning visit.',
    createdAt: '2026-12-23T10:00:00.000Z',
    updatedAt: '2026-12-24T10:00:00.000Z',
  },
  {
    id: 'VIS002',
    customerName: 'Priya Mehta',
    email: 'priya.mehta@example.com',
    phone: '+91 98200 12345',
    propertyTitle: 'Premium 2 BHK Residence',
    propertyReference: 'SM002',
    propertyId: 'SM002',
    visitDate: '2026-12-29',
    visitTime: '15:30',
    status: 'REQUESTED',
    notes: 'Awaiting confirmation.',
    createdAt: '2026-12-24T08:00:00.000Z',
    updatedAt: '2026-12-24T08:00:00.000Z',
  },
  {
    id: 'VIS003',
    customerName: 'Amit Desai',
    email: 'amit.desai@example.com',
    phone: '+91 98190 54321',
    propertyTitle: 'General Property Visit',
    propertyReference: '—',
    propertyId: '',
    visitDate: '2026-12-20',
    visitTime: '12:00',
    status: 'COMPLETED',
    notes: 'Visit completed successfully.',
    createdAt: '2026-12-18T09:00:00.000Z',
    updatedAt: '2026-12-20T13:00:00.000Z',
  },
]

function readVisits(): AdminSiteVisit[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored) as AdminSiteVisit[]
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoVisits))
    return demoVisits
  } catch {
    return demoVisits
  }
}

function saveVisits(visits: AdminSiteVisit[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(visits))
}

export const siteVisitService = {
  getAll(): AdminSiteVisit[] {
    return readVisits().sort((a, b) => {
      return (
        `${a.visitDate}T${a.visitTime}`.localeCompare(
          `${b.visitDate}T${b.visitTime}`
        )
      )
    })
  },

  create(input: SiteVisitInput): AdminSiteVisit[] {
    const visits = readVisits()
    const now = new Date().toISOString()

    const newVisit: AdminSiteVisit = {
      ...input,
      id: `VIS${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    }

    const updated = [newVisit, ...visits]
    saveVisits(updated)
    return updated
  },

  update(id: string, input: SiteVisitInput): AdminSiteVisit[] {
    const visits = readVisits().map((visit) =>
      visit.id === id
        ? { ...visit, ...input, updatedAt: new Date().toISOString() }
        : visit
    )

    saveVisits(visits)
    return visits
  },

  updateStatus(id: string, status: SiteVisitStatus): AdminSiteVisit[] {
    const visits = readVisits().map((visit) =>
      visit.id === id
        ? { ...visit, status, updatedAt: new Date().toISOString() }
        : visit
    )

    saveVisits(visits)
    return visits
  },

  delete(id: string): AdminSiteVisit[] {
    const visits = readVisits().filter((visit) => visit.id !== id)
    saveVisits(visits)
    return visits
  },
}
