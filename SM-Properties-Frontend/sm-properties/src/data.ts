import type { Property, ServiceItem } from './types'

const photo = (id: string, w = 1280) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`

// Editorial fallback photography used when an image is unavailable or for section art
export const editorialImages = {
  approach: photo('photo-1600585154526-990dced4db0d', 1400),
  shreyasBand: photo('photo-1600566753086-00f18fb6b3ea', 1600),
  locations: photo('photo-1486406146926-c627a92ad1ab', 1400),
  ownerBanner: photo('photo-1600607687644-c7171b42498f', 1500),
  ownerHero: photo('photo-1600566753190-17f0baa2a6c3', 1500),
  portrait: photo('photo-1560250097-0b93528c311a', 1100),
  catApartment: photo('photo-1600210492486-724fe5c67fb0', 1200),
  catVilla: photo('photo-1600585154340-be6161a56a0c', 1200),
  catCommercial: photo('photo-1497366754035-f200968a6e72', 1200),
  catReady: photo('photo-1600607687920-4e2a09cf159d', 1200)
}

export const properties: Property[] = [
  {
    id: 'SM001',
    slug: 'serene-heights-2bhk',
    title: 'Serene Heights Residence',
    location: 'Hiranandani Estate, Thane West',
    locality: 'hiranandani-estate',
    listingType: 'BUY',
    category: 'Residential',
    type: 'Apartment / Flat',
    price: 14800000,
    priceLabel: '₹1.48 Cr',
    bhk: 2,
    area: 915,
    bathrooms: 2,
    furnishing: 'Semi-furnished',
    possession: 'Ready to move',
    floor: '14th of 28',
    facing: 'East',
    parking: '1 Covered',
    highlights: [
      'Cross-ventilated living and dining deck',
      'Walkable access to township retail and gardens',
      'Well-maintained tower with concierge lobby'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Gym', 'Swimming pool', 'Clubhouse'],
    image: photo('photo-1600607687939-ce8a6c25118c'),
    images: [
      photo('photo-1600607687939-ce8a6c25118c', 1600),
      photo('photo-1600607687920-4e2a09cf159d', 1600),
      photo('photo-1600566753086-00f18fb6b3ea', 1600),
      photo('photo-1600210492486-724fe5c67fb0', 1600)
    ],
    description:
      'A beautifully proportioned two-bedroom residence in the heart of Hiranandani Estate. Generous daylight streams into the living pavilion, paired with warm wood finishes, serene neighbourhood views, and effortless access to everyday essentials.',
    neighbourhoodNote:
      'Hiranandani Estate is prized for its tree-lined avenues, schools, hospitals, cafes, and planned residential calm along Ghodbunder Road.',
    featured: true,
    date: '2026-11-20',
    status: 'AVAILABLE'
  },
  {
    id: 'SM002',
    slug: 'the-palm-villa',
    title: 'The Palm Villa',
    location: 'Manpada, Thane',
    locality: 'manpada',
    listingType: 'BUY',
    category: 'Residential',
    type: 'Villa / Independent House',
    price: 38500000,
    priceLabel: '₹3.85 Cr',
    bhk: 4,
    area: 2480,
    bathrooms: 4,
    furnishing: 'Unfurnished',
    possession: 'Ready to move',
    floor: 'G + 1 Independent',
    facing: 'North-East',
    parking: '2 Covered',
    highlights: [
      'Private landscaped courtyard and sit-out terrace',
      'Double-height formal living room',
      'Gated low-density residential enclave'
    ],
    amenities: ['Parking', 'Garden', 'Security', 'Power backup'],
    image: photo('photo-1600585154340-be6161a56a0c'),
    images: [
      photo('photo-1600585154340-be6161a56a0c', 1600),
      photo('photo-1600607687644-c7171b42498f', 1600),
      photo('photo-1600566753190-17f0baa2a6c3', 1600),
      photo('photo-1600585154526-990dced4db0d', 1600)
    ],
    description:
      'An independent four-bedroom villa offering calm outdoor spaces, generous entertaining volumes, and complete residential privacy. Thoughtfully sited within a quiet Manpada pocket while staying well-connected to Thane’s main arterial corridors.',
    neighbourhoodNote:
      'Manpada blends spacious residential enclaves with swift access to shopping, dining, and the Eastern Express Highway.',
    featured: true,
    date: '2026-11-12',
    status: 'AVAILABLE'
  },
  {
    id: 'SM003',
    slug: 'urban-nest-1bhk',
    title: 'Urban Nest',
    location: 'Majiwada, Thane',
    locality: 'majiwada',
    listingType: 'RENT',
    category: 'Residential',
    type: 'Apartment / Flat',
    price: 26000,
    priceLabel: '₹26,000 / month',
    bhk: 1,
    area: 585,
    bathrooms: 1,
    furnishing: 'Furnished',
    possession: 'Ready to move',
    floor: '9th of 24',
    facing: 'West',
    parking: '1 Open',
    highlights: [
      'Fully furnished with modular kitchen and wardrobes',
      'Minutes from Majiwada junction & expressway',
      'Ideal for professionals or couples'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Gym'],
    image: photo('photo-1600210492486-724fe5c67fb0'),
    images: [
      photo('photo-1600210492486-724fe5c67fb0', 1600),
      photo('photo-1600607687920-4e2a09cf159d', 1600),
      photo('photo-1600566753086-00f18fb6b3ea', 1600)
    ],
    description:
      'A bright, move-in-ready one-bedroom apartment with crisp contemporary furnishings, smart storage planning, and quick access to Majiwada’s everyday conveniences, business parks, and transit links.',
    neighbourhoodNote:
      'Majiwada sits at one of Thane’s most connected junctions, bridging Pokhran Road, Ghodbunder Road, and the Eastern Express Highway.',
    featured: true,
    date: '2026-12-01',
    status: 'AVAILABLE'
  },
  {
    id: 'SM004',
    slug: 'skyline-residences-3bhk',
    title: 'Skyline Residences',
    location: 'Ghodbunder Road, Thane',
    locality: 'ghodbunder-road',
    listingType: 'BUY',
    category: 'Residential',
    type: 'Apartment / Flat',
    price: 21900000,
    priceLabel: '₹2.19 Cr',
    bhk: 3,
    area: 1420,
    bathrooms: 3,
    furnishing: 'Semi-furnished',
    possession: 'Under construction',
    floor: '21st of 34',
    facing: 'East',
    parking: '2 Covered',
    highlights: [
      'Expansive deck overlooking the green horizon',
      'En-suite bedrooms with dedicated utility space',
      'Clubhouse, lap pool, and landscaped podium'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Gym', 'Swimming pool', 'Garden'],
    image: photo('photo-1600607687920-4e2a09cf159d'),
    images: [
      photo('photo-1600607687920-4e2a09cf159d', 1600),
      photo('photo-1600566753086-00f18fb6b3ea', 1600),
      photo('photo-1600607687939-ce8a6c25118c', 1600)
    ],
    description:
      'A contemporary three-bedroom home along Ghodbunder Road designed around natural light, generous room proportions, and calm family living — framed by modern podium amenities and open views.',
    neighbourhoodNote:
      'Ghodbunder Road offers a wide corridor of modern residential developments backed by proximity to Sanjay Gandhi National Park.',
    featured: true,
    date: '2026-10-18',
    status: 'AVAILABLE'
  },
  {
    id: 'SM005',
    slug: 'lakeview-courtyard',
    title: 'Lakeview Courtyard',
    location: 'Pokhran Road, Thane',
    locality: 'pokhran-road',
    listingType: 'BUY',
    category: 'Residential',
    type: 'Apartment / Flat',
    price: 17200000,
    priceLabel: '₹1.72 Cr',
    bhk: 2,
    area: 1080,
    bathrooms: 2,
    furnishing: 'Unfurnished',
    possession: 'Ready to move',
    floor: '11th of 22',
    facing: 'North',
    parking: '1 Covered',
    highlights: [
      'Spacious 1,080 sq.ft. carpet layout with wide balcony',
      'Close to Yeoor foothills and Upvan Lake',
      'Quiet residential society with lush grounds'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Garden', 'Clubhouse'],
    image: photo('photo-1600566753190-17f0baa2a6c3'),
    images: [
      photo('photo-1600566753190-17f0baa2a6c3', 1600),
      photo('photo-1600607687644-c7171b42498f', 1600),
      photo('photo-1600210492486-724fe5c67fb0', 1600)
    ],
    description:
      'A warm and welcoming two-bedroom residence in one of Thane’s most sought-after leafy pockets. Generous interior proportions offer a blank canvas to shape your ideal family home.',
    neighbourhoodNote:
      'Pokhran Road is admired for its calmer residential vibe, proximity to schools, and green views towards Yeoor hills and Upvan.',
    featured: true,
    date: '2026-09-29',
    status: 'AVAILABLE'
  },
  {
    id: 'SM006',
    slug: 'commercial-studio-majiwada',
    title: 'Commercial Studio Suite',
    location: 'Majiwada, Thane',
    locality: 'majiwada',
    listingType: 'RENT',
    category: 'Commercial',
    type: 'Office',
    price: 68000,
    priceLabel: '₹68,000 / month',
    bhk: 0,
    area: 820,
    bathrooms: 1,
    furnishing: 'Semi-furnished',
    possession: 'Ready to move',
    floor: '6th of 14',
    facing: 'East',
    parking: '1 Reserved',
    highlights: [
      'Reception desk, glass cabin, and open workstation floor',
      'Direct access to Eastern Express Highway corridor',
      'Professional commercial tower with power backup'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Power backup'],
    image: photo('photo-1497366754035-f200968a6e72'),
    images: [
      photo('photo-1497366754035-f200968a6e72', 1600),
      photo('photo-1497366811353-6870744d04b2', 1600),
      photo('photo-1486406146926-c627a92ad1ab', 1600)
    ],
    description:
      'A flexible commercial workspace suited for boutique studios, advisory practices, and growing teams seeking strong highway visibility and a refined building address in Majiwada.',
    neighbourhoodNote:
      'A prime commercial address with easy commuting access across Thane, Mulund, and Navi Mumbai.',
    featured: true,
    date: '2026-11-05',
    status: 'AVAILABLE'
  },
  {
    id: 'SM007',
    slug: 'garden-view-2bhk',
    title: 'Garden View Apartment',
    location: 'Thane West',
    locality: 'thane-west',
    listingType: 'BUY',
    category: 'Residential',
    type: 'Apartment / Flat',
    price: 11200000,
    priceLabel: '₹1.12 Cr',
    bhk: 2,
    area: 870,
    bathrooms: 2,
    furnishing: 'Furnished',
    possession: 'Ready to move',
    floor: '7th of 18',
    facing: 'South-East',
    parking: '1 Covered',
    highlights: [
      'Overlooks quiet internal landscaped garden',
      'Tastefully furnished and ready for immediate handover',
      'Easy access to schools, markets, and station'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Garden'],
    image: photo('photo-1600585154526-990dced4db0d'),
    images: [
      photo('photo-1600585154526-990dced4db0d', 1600),
      photo('photo-1600210492486-724fe5c67fb0', 1600),
      photo('photo-1600607687939-ce8a6c25118c', 1600)
    ],
    description:
      'An inviting, furnished two-bedroom apartment with a practical floor plan and a peaceful green outlook in central Thane West — thoughtfully maintained and ready to move into.',
    neighbourhoodNote:
      'Central Thane West connects established social infrastructure, daily convenience markets, and reliable rail and road transit.',
    date: '2026-08-17',
    status: 'AVAILABLE'
  },
  {
    id: 'SM008',
    slug: 'estate-corner-shop',
    title: 'Estate Corner Retail',
    location: 'Hiranandani Estate, Thane',
    locality: 'hiranandani-estate',
    listingType: 'RENT',
    category: 'Commercial',
    type: 'Shop',
    price: 95000,
    priceLabel: '₹95,000 / month',
    bhk: 0,
    area: 640,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    possession: 'Ready to move',
    floor: 'Ground Floor',
    facing: 'Main Street',
    parking: 'Visitor Parking',
    highlights: [
      'High-visibility corner glass frontage',
      'Established residential footfall catchment',
      'Suitable for cafe, clinic, salon, or boutique retail'
    ],
    amenities: ['Parking', 'Security', 'Power backup'],
    image: photo('photo-1497366811353-6870744d04b2'),
    images: [
      photo('photo-1497366811353-6870744d04b2', 1600),
      photo('photo-1497366754035-f200968a6e72', 1600),
      photo('photo-1486406146926-c627a92ad1ab', 1600)
    ],
    description:
      'A prominent ground-floor retail opportunity positioned along a bustling street in Hiranandani Estate, benefiting from a mature residential catchment and strong daily visibility.',
    neighbourhoodNote:
      'High-street retail in Hiranandani Estate serves a dense, discerning community of families and office professionals.',
    date: '2026-07-11',
    status: 'AVAILABLE'
  },
  {
    id: 'SM009',
    slug: 'manpada-family-home',
    title: 'Manpada Family Home',
    location: 'Manpada, Thane',
    locality: 'manpada',
    listingType: 'BUY',
    category: 'Residential',
    type: 'Apartment / Flat',
    price: 28500000,
    priceLabel: '₹2.85 Cr',
    bhk: 4,
    area: 1880,
    bathrooms: 4,
    furnishing: 'Semi-furnished',
    possession: 'Ready to move',
    floor: '18th of 30',
    facing: 'East',
    parking: '2 Covered',
    highlights: [
      'Distinct entertaining and private bedroom wings',
      'Floor-to-ceiling glazing with panoramic skyline views',
      'Full-service residential complex with pool and gym'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Gym', 'Swimming pool'],
    image: photo('photo-1600607687644-c7171b42498f'),
    images: [
      photo('photo-1600607687644-c7171b42498f', 1600),
      photo('photo-1600566753190-17f0baa2a6c3', 1600),
      photo('photo-1600585154340-be6161a56a0c', 1600)
    ],
    description:
      'A generously scaled four-bedroom family residence offering distinct formal living and private zones, expansive daylight, and a well-connected Manpada address suited for long-term living.',
    neighbourhoodNote:
      'Manpada combines mature neighbourhood comforts with upscale residential towers and swift access to Ghodbunder Road.',
    date: '2026-12-05',
    status: 'AVAILABLE'
  },
  {
    id: 'SM010',
    slug: 'ghodbunder-starter-home',
    title: 'The Grove Residences',
    location: 'Ghodbunder Road, Thane',
    locality: 'ghodbunder-road',
    listingType: 'BUY',
    category: 'Residential',
    type: 'Apartment / Flat',
    price: 7900000,
    priceLabel: '₹79 L',
    bhk: 1,
    area: 620,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    possession: 'Under construction',
    floor: '12th of 26',
    facing: 'North-West',
    parking: '1 Covered',
    highlights: [
      'Smartly planned 1 BHK with zero wasted corridor area',
      'Thoughtful starter residence or long-term rental option',
      'Positioned inside an upcoming green enclave'
    ],
    amenities: ['Parking', 'Lift', 'Security', 'Gym'],
    image: photo('photo-1600566753086-00f18fb6b3ea'),
    images: [
      photo('photo-1600566753086-00f18fb6b3ea', 1600),
      photo('photo-1600607687920-4e2a09cf159d', 1600),
      photo('photo-1600210492486-724fe5c67fb0', 1600)
    ],
    description:
      'An efficient, contemporary one-bedroom residence along a growing residential corridor of Ghodbunder Road — combining thoughtful layout geometry with modern community facilities.',
    neighbourhoodNote:
      'Well-suited for first-time buyers looking for newer residential inventory with expanding civic connectivity.',
    date: '2026-06-30',
    status: 'AVAILABLE'
  }
]

export const services: ServiceItem[] = [
  {
    slug: 'buying-assistance',
    title: 'Buying assistance',
    shortTitle: 'Buying',
    eyebrow: 'MAKE THE RIGHT MOVE',
    description: 'Clear guidance from the initial shortlist and site visits right through to final paperwork.',
    image: photo('photo-1600607687939-ce8a6c25118c', 1400),
    details: 'We help you define what matters, compare suitable homes and navigate each step with clarity.',
    longDescription:
      'Purchasing a home or investment property involves more than scanning online listings. We begin by understanding your lifestyle, commute, budget, and long-term priorities — then curate a focused shortlist and coordinate every viewing and conversation with honest context.',
    deliverables: [
      'Requirement discovery and budget alignment',
      'Curated shortlist across suitable Thane neighbourhoods',
      'Organized site visits with objective pros & trade-offs',
      'Guidance on offer discussions and documentation steps'
    ],
    steps: [
      { num: '01', title: 'Align priorities', copy: 'Clarify your preferred localities, configuration, possession timeline, and comfort budget.' },
      { num: '02', title: 'Shortlist thoughtfully', copy: 'Review a curated set of relevant properties rather than endless unrelated options.' },
      { num: '03', title: 'Visit & evaluate', copy: 'Walk through homes side by side with clear notes on layout, light, and surroundings.' },
      { num: '04', title: 'Move forward calmly', copy: 'Coordinate discussions, due-diligence checkpoints, and handover conversations.' }
    ],
    faqs: [
      ['How do we start a buying search?', 'Reach out via the contact form, email, or WhatsApp with your preferred Thane areas, approximate budget, and configuration.'],
      ['Do you cover both ready-to-move and under-construction homes?', 'Yes. We can help you compare ready-to-move resale options as well as under-construction residences based on your timeline.'],
      ['Should I independently verify documents?', 'Always. Property details are shared based on available information; buyers should independently verify legal documents and terms with their advisor before proceeding.']
    ]
  },
  {
    slug: 'selling-property',
    title: 'Selling assistance',
    shortTitle: 'Selling',
    eyebrow: 'SELL WITH CONFIDENCE',
    description: 'A thoughtful approach to positioning, presenting, and connecting your property with genuine buyers.',
    image: photo('photo-1600585154340-be6161a56a0c', 1400),
    details: 'From understanding your property and its neighbourhood context to coordinating serious enquiries, we help make the selling journey more considered.',
    longDescription:
      'Selling well starts with clear presentation and realistic positioning. We take time to understand your property’s strengths, coordinate focused buyer enquiries, and keep communication transparent so you stay in control of every decision.',
    deliverables: [
      'Property review and positioning discussion',
      'Structured presentation of key highlights and specifications',
      'Screening and coordination of genuine buyer viewings',
      'Direct, transparent communication through discussions'
    ],
    steps: [
      { num: '01', title: 'Share your property', copy: 'Submit details through our owner form covering layout, locality, and expectations.' },
      { num: '02', title: 'Position clearly', copy: 'Discuss how the home fits nearby alternatives and your preferred selling timeline.' },
      { num: '03', title: 'Coordinate interest', copy: 'Arrange organized viewings with buyers whose requirements genuinely match.' },
      { num: '04', title: 'Conclude smoothly', copy: 'Support constructive offer conversations and next steps toward agreement.' }
    ],
    faqs: [
      ['Does submitting my property mean it is listed immediately?', 'No. Submitting details simply starts a conversation. Everything is reviewed and discussed with you before any listing goes live.'],
      ['Can joint owners or authorized representatives enquire?', 'Yes. Just indicate your ownership status when sharing the property details.'],
      ['Is there any obligation to proceed?', 'None at all. You remain completely free to decide how and when you wish to move forward.']
    ]
  },
  {
    slug: 'rental-assistance',
    title: 'Rental assistance',
    shortTitle: 'Rentals',
    eyebrow: 'A BETTER RENTAL JOURNEY',
    description: 'Support for tenants seeking the right home and landlords looking for responsible occupants.',
    image: photo('photo-1600210492486-724fe5c67fb0', 1400),
    details: 'We help tenants and property owners coordinate viewings, expectations and rental discussions without unnecessary back-and-forth.',
    longDescription:
      'Whether you are relocating to Thane, upgrading to a larger apartment, or leasing out a property you own, we focus on matching expectations cleanly — covering furnishing, move-in dates, budgets, and society preferences upfront.',
    deliverables: [
      'Tenant requirement mapping and locality matching',
      'Pre-screened rental viewings coordinated to your schedule',
      'Clear alignment on rent, deposit, and move-in timelines',
      'Owner support for positioning and finding suitable tenants'
    ],
    steps: [
      { num: '01', title: 'Share requirements', copy: 'Outline furnishing needs, move-in window, monthly budget, and preferred pockets.' },
      { num: '02', title: 'Match options', copy: 'Review rental homes or workspaces that genuinely fit your criteria.' },
      { num: '03', title: 'Schedule visits', copy: 'Coordinate focused walkthroughs at times that work for both sides.' },
      { num: '04', title: 'Align terms', copy: 'Facilitate clear discussions around rental terms, deposit, and handover dates.' }
    ],
    faqs: [
      ['Can I list a property for rent through SM Properties?', 'Yes. Select Rent on the List Your Property page and share your expected monthly rent and furnishing status.'],
      ['Do you handle furnished and unfurnished homes?', 'Yes, we assist across furnished, semi-furnished, and unfurnished residential rentals as well as commercial leases.'],
      ['How quickly can visits be arranged?', 'Timing depends on current availability and owner coordination; share your preferred window and we will follow up promptly.']
    ]
  },
  {
    slug: 'commercial-property',
    title: 'Commercial real estate advisory',
    shortTitle: 'Commercial',
    eyebrow: 'SPACE FOR WHAT’S NEXT',
    description: 'Practical advisory for office suites, studios, and street-facing retail requirements across Thane.',
    image: photo('photo-1497366754035-f200968a6e72', 1400),
    details: 'Explore office and retail opportunities with grounded information on catchment, visibility, access, and practical building suitability.',
    longDescription:
      'The right workspace or retail address directly supports how a business operates. We help founders, practices, and brands assess practical factors — connectivity, parking, frontage, catchment, and layout flexibility — before committing to a space.',
    deliverables: [
      'Office and retail space shortlisting across commercial corridors',
      'Catchment, visibility, and access considerations',
      'Coordinated walkthroughs with building or owner representatives',
      'Balanced support for leasing and commercial purchase briefs'
    ],
    steps: [
      { num: '01', title: 'Define business use', copy: 'Understand team size, client footfall, frontage requirements, and commute access.' },
      { num: '02', title: 'Shortlist locations', copy: 'Compare commercial hubs like Majiwada, Hiranandani Estate, and Thane West.' },
      { num: '03', title: 'Inspect practically', copy: 'Evaluate floor plates, parking, power backup, and building upkeep on site.' },
      { num: '04', title: 'Structure next steps', copy: 'Coordinate discussions around lease terms, fit-out windows, or purchase steps.' }
    ],
    faqs: [
      ['What types of commercial spaces do you advise on?', 'Primarily boutique offices, studio suites, and high-street or township retail shops in Thane.'],
      ['Can you assist businesses relocating from another city?', 'Yes. We can narrow down options remotely before scheduling focused in-person visits when you are in Thane.'],
      ['Do you support commercial landlords too?', 'Yes. Property owners can submit commercial offices or retail spaces via our owner enquiry page.']
    ]
  },
  {
    slug: 'investment-guidance',
    title: 'Property consultation',
    shortTitle: 'Consultation',
    eyebrow: 'THINK LONG TERM',
    description: 'One-on-one consultations to help you evaluate locations, property types, and long-term decisions.',
    image: photo('photo-1486406146926-c627a92ad1ab', 1400),
    details: 'We help you frame your requirements and evaluate property opportunities with a grounded perspective on neighbourhood, liveability, and use.',
    longDescription:
      'Sometimes the most valuable first step is an unhurried conversation before you commit to buying, selling, or leasing. Our property consultations help you compare neighbourhoods, clarify trade-offs between ready and under-construction inventory, and organize a realistic plan.',
    deliverables: [
      'Focused one-on-one discussion tailored to your requirement',
      'Locality-by-locality comparison across key Thane pockets',
      'Practical framework to weigh buy vs. rent or upgrade decisions',
      'Clear checklist of questions to ask during site visits'
    ],
    steps: [
      { num: '01', title: 'Outline your question', copy: 'Share whether you are comparing areas, timing a sale, or evaluating an opportunity.' },
      { num: '02', title: 'Review context', copy: 'Discuss liveability, connectivity, layout practicality, and key considerations.' },
      { num: '03', title: 'Weigh trade-offs', copy: 'Look objectively at alternatives without sales pressure or exaggerated promises.' },
      { num: '04', title: 'Choose your next step', copy: 'Decide calmly whether to shortlist properties, prepare a listing, or take more time.' }
    ],
    faqs: [
      ['Is property consultation guaranteed financial advice?', 'No. Consultations provide grounded property and neighbourhood perspective, not financial advice or guaranteed returns.'],
      ['Who is this best suited for?', 'First-time buyers, families planning an upgrade, owners weighing whether to sell or rent, and businesses exploring Thane.'],
      ['How do I request a consultation?', 'Send a note through the Contact page or WhatsApp with a short summary of what you would like to discuss.']
    ]
  },
  {
    slug: 'site-visit-coordination',
    title: 'Site visit coordination',
    shortTitle: 'Site visits',
    eyebrow: 'SEE IT FOR YOURSELF',
    description: 'Organized, unhurried property walkthroughs planned so every visit is informative and worthwhile.',
    image: photo('photo-1600607687920-4e2a09cf159d', 1400),
    details: 'We coordinate suitable visit requests and help you prepare practical questions before stepping through the door.',
    longDescription:
      'Photographs tell only part of the story — light, street noise, building upkeep, and room proportions are best experienced in person. We group visits sensibly across nearby pockets so you can compare thoughtfully without rushing.',
    deliverables: [
      'Coordinated viewing schedules across one or more properties',
      'Summary sheet of property specs to review on site',
      'Practical comparison checklist for light, ventilation, and surroundings',
      'Responsive follow-up for second viewings or questions'
    ],
    steps: [
      { num: '01', title: 'Select properties', copy: 'Choose listings you want to see in person or use your Wishlist & Compare list.' },
      { num: '02', title: 'Share availability', copy: 'Let us know your preferred days and time slots.' },
      { num: '03', title: 'Coordinate access', copy: 'We confirm access directly with owners or representatives where available.' },
      { num: '04', title: 'Review impressions', copy: 'Debrief after visits to refine your shortlist or request follow-up details.' }
    ],
    faqs: [
      ['Can I request visits to multiple properties together?', 'Yes. Sharing your Wishlist or Compare list makes it easy to organize a smooth multi-stop route.'],
      ['Is a submitted visit request immediately confirmed?', 'No. All visit requests are subject to availability and confirmation; we will reach out to finalize timing.'],
      ['Can family members join the visit?', 'Of course — feel free to mention how many people will be attending when coordinating.']
    ]
  }
]

export const testimonials = [
  {
    name: 'Aarav & Neha',
    role: 'Home buyers · Thane West',
    quote:
      'The process felt considered from the very first call. Clear options, straightforward conversations, and patient support through every visit.'
  },
  {
    name: 'Rohan P.',
    role: 'Property owner · Manpada',
    quote:
      'Communication stayed direct and respectful throughout. Our property details and expectations were understood without unnecessary back and forth.'
  },
  {
    name: 'Meera S.',
    role: 'Tenant · Majiwada',
    quote:
      'Instead of overwhelming us with random listings, the shortlist actually matched what we needed and made comparing homes effortless.'
  }
]

export const filterLocations = [
  { value: 'thane-west', label: 'Thane West' },
  { value: 'ghodbunder-road', label: 'Ghodbunder Road' },
  { value: 'hiranandani-estate', label: 'Hiranandani Estate' },
  { value: 'majiwada', label: 'Majiwada' },
  { value: 'manpada', label: 'Manpada' },
  { value: 'pokhran-road', label: 'Pokhran Road' }
] as const

export const propertyTypes = [
  'Apartment / Flat',
  'Villa / Independent House',
  'Plot / Land',
  'Office',
  'Shop'
] as const

export const allAmenities = [
  'Parking',
  'Lift',
  'Security',
  'Gym',
  'Swimming pool',
  'Garden',
  'Clubhouse',
  'Power backup'
] as const
