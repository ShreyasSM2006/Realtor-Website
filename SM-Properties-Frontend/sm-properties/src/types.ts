export type ListingType = 'BUY' | 'RENT'

export type Property = {
  id: string
  slug: string
  title: string
  location: string
  locality: string
  listingType: ListingType
  category: 'Residential' | 'Commercial'
  type: string
  price: number
  priceLabel: string
  bhk: number
  area: number
  bathrooms: number
  furnishing: string
  possession: string
  floor?: string
  facing?: string
  parking?: string
  highlights?: string[]
  amenities: string[]
  image: string
  images: string[]
  description: string
  neighbourhoodNote?: string
  featured?: boolean
  date: string
  status: 'AVAILABLE' | 'SOLD' | 'RENTED'
}

export type ServiceItem = {
  slug: string
  title: string
  shortTitle: string
  eyebrow: string
  description: string
  image: string
  details: string
  longDescription: string
  deliverables: string[]
  steps: { num: string; title: string; copy: string }[]
  faqs: [string, string][]
}
