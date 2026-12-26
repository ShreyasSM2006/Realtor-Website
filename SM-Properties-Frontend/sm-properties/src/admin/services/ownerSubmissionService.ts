
export type SubmissionStatus =
  | 'PENDING'
  | 'REVIEWED'
  | 'LISTED'
  | 'REJECTED'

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
  bedrooms: number | null
  area: number | null
  expectedPrice: number | null
  details: string
  status: SubmissionStatus
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = 'sm_admin_owner_submissions_v1'

const demoSubmissions: AdminOwnerSubmission[] = [
  {
    id: 'OWN001',
    ownerName: 'Vikram Shah',
    email: 'vikram.shah@example.com',
    phone: '+91 98765 12345',
    propertyType: 'APARTMENT',
    propertyTitle: 'Spacious 3 BHK Apartment',
    location: 'Hiranandani Estate, Thane',
    category: 'RESIDENTIAL',
    listingPurpose: 'SALE',
    bedrooms: 3,
    area: 1450,
    expectedPrice: 18500000,
    details: 'Well-maintained apartment with parking and balcony.',
    status: 'PENDING',
    createdAt: '2026-12-24T10:00:00.000Z',
    updatedAt: '2026-12-24T10:00:00.000Z',
  },
  {
    id: 'OWN002',
    ownerName: 'Neha Kulkarni',
    email: 'neha.k@example.com',
    phone: '+91 98200 54321',
    propertyType: 'VILLA',
    propertyTitle: 'Independent Villa',
    location: 'Manpada, Thane',
    category: 'RESIDENTIAL',
    listingPurpose: 'SALE',
    bedrooms: 4,
    area: 2600,
    expectedPrice: 32000000,
    details: 'Owner-occupied property. Available for inspection.',
    status: 'REVIEWED',
    createdAt: '2026-12-22T08:30:00.000Z',
    updatedAt: '2026-12-23T09:00:00.000Z',
  },
  {
    id: 'OWN003',
    ownerName: 'Rajesh Patil',
    email: 'rajesh.p@example.com',
    phone: '+91 98190 11111',
    propertyType: 'OFFICE',
    propertyTitle: 'Commercial Office Space',
    location: 'Wagle Estate, Thane',
    category: 'COMMERCIAL',
    listingPurpose: 'RENT',
    bedrooms: null,
    area: 900,
    expectedPrice: 65000,
    details: 'Furnished office space suitable for a small business.',
    status: 'LISTED',
    createdAt: '2026-12-19T11:00:00.000Z',
    updatedAt: '2026-12-21T11:00:00.000Z',
  },
  {
    id: 'OWN004',
    ownerName: 'Sanjay More',
    email: 'sanjay.m@example.com',
    phone: '+91 98920 22222',
    propertyType: 'PLOT',
    propertyTitle: 'Residential Plot',
    location: 'Ghodbunder Road, Thane',
    category: 'LAND',
    listingPurpose: 'SALE',
    bedrooms: null,
    area: 1800,
    expectedPrice: 9000000,
    details: 'Residential plot with road access.',
    status: 'REJECTED',
    createdAt: '2026-12-17T09:00:00.000Z',
    updatedAt: '2026-12-18T09:00:00.000Z',
  },
]

function readSubmissions(): AdminOwnerSubmission[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored) as AdminOwnerSubmission[]
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoSubmissions))
    return demoSubmissions
  } catch {
    return demoSubmissions
  }
}

function saveSubmissions(submissions: AdminOwnerSubmission[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions))
}

export const ownerSubmissionService = {
  getAll(): AdminOwnerSubmission[] {
    return readSubmissions().sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
  },

  getById(id: string): AdminOwnerSubmission | undefined {
    return readSubmissions().find((item) => item.id === id)
  },

  updateStatus(
    id: string,
    status: SubmissionStatus
  ): AdminOwnerSubmission[] {
    const submissions = readSubmissions().map((item) =>
      item.id === id
        ? { ...item, status, updatedAt: new Date().toISOString() }
        : item
    )

    saveSubmissions(submissions)
    return submissions
  },

  delete(id: string): AdminOwnerSubmission[] {
    const submissions = readSubmissions().filter(
      (item) => item.id !== id
    )

    saveSubmissions(submissions)
    return submissions
  },
}
