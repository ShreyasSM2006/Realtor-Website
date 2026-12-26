
export type EnquiryStatus = 'NEW' | 'CONTACTED' | 'CLOSED'

export interface AdminEnquiry {
  id: string
  name: string
  email: string
  phone: string
  message: string
  status: EnquiryStatus
  propertyId: string | null
  propertyTitle: string
  propertyReference: string
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = 'sm_admin_enquiries_v1'

const demoEnquiries: AdminEnquiry[] = [
  {
    id: 'ENQ001',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@example.com',
    phone: '+91 98765 43210',
    message: 'I am interested in this property. Please share more details about the pricing and availability.',
    status: 'NEW',
    propertyId: 'SM001',
    propertyTitle: 'Luxury 3 BHK Apartment',
    propertyReference: 'SM001',
    createdAt: '2026-12-24T10:30:00.000Z',
    updatedAt: '2026-12-24T10:30:00.000Z',
  },
  {
    id: 'ENQ002',
    name: 'Priya Mehta',
    email: 'priya.mehta@example.com',
    phone: '+91 98200 12345',
    message: 'Would like to schedule a discussion regarding the property.',
    status: 'CONTACTED',
    propertyId: 'SM002',
    propertyTitle: 'Premium 2 BHK Residence',
    propertyReference: 'SM002',
    createdAt: '2026-12-22T08:15:00.000Z',
    updatedAt: '2026-12-23T09:00:00.000Z',
  },
  {
    id: 'ENQ003',
    name: 'Amit Desai',
    email: 'amit.desai@example.com',
    phone: '+91 98190 54321',
    message: 'Please let me know if the quoted price is negotiable.',
    status: 'CLOSED',
    propertyId: null,
    propertyTitle: 'General Enquiry',
    propertyReference: '—',
    createdAt: '2026-12-19T12:00:00.000Z',
    updatedAt: '2026-12-20T11:00:00.000Z',
  },
]

function readEnquiries(): AdminEnquiry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored) as AdminEnquiry[]
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoEnquiries))
    return demoEnquiries
  } catch {
    return demoEnquiries
  }
}

function saveEnquiries(enquiries: AdminEnquiry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(enquiries))
}

export const enquiryService = {
  getAll(): AdminEnquiry[] {
    return readEnquiries().sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
  },

  getById(id: string): AdminEnquiry | undefined {
    return readEnquiries().find((enquiry) => enquiry.id === id)
  },

  updateStatus(id: string, status: EnquiryStatus): AdminEnquiry[] {
    const enquiries = readEnquiries().map((enquiry) =>
      enquiry.id === id
        ? { ...enquiry, status, updatedAt: new Date().toISOString() }
        : enquiry
    )

    saveEnquiries(enquiries)
    return enquiries
  },

  delete(id: string): AdminEnquiry[] {
    const enquiries = readEnquiries().filter(
      (enquiry) => enquiry.id !== id
    )

    saveEnquiries(enquiries)
    return enquiries
  },
}
