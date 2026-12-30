import "dotenv/config";
import crypto from "node:crypto";
import { prisma } from "../src/config/database.js";

const photo = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

const locationsSeed = [
  {
    slug: "thane-west",
    locality: "Thane West",
    city: "Thane",
    state: "Maharashtra",
    country: "India",
    description:
      "Central Thane West connects established social infrastructure, daily convenience markets, and reliable rail and road transit.",
    connectivity: "Thane Railway Station, Eastern Express Highway, Ghodbunder corridor",
  },
  {
    slug: "ghodbunder-road",
    locality: "Ghodbunder Road",
    city: "Thane",
    state: "Maharashtra",
    country: "India",
    description:
      "Ghodbunder Road offers a wide corridor of modern residential developments backed by proximity to Sanjay Gandhi National Park.",
    connectivity: "Western & Eastern Express link road, upcoming metro corridor",
  },
  {
    slug: "hiranandani-estate",
    locality: "Hiranandani Estate",
    city: "Thane",
    state: "Maharashtra",
    country: "India",
    description:
      "Hiranandani Estate is prized for its tree-lined avenues, schools, hospitals, cafes, and planned residential calm along Ghodbunder Road.",
    connectivity: "Direct access to Ghodbunder Road, township schools & retail",
  },
  {
    slug: "majiwada",
    locality: "Majiwada",
    city: "Thane",
    state: "Maharashtra",
    country: "India",
    description:
      "Majiwada sits at one of Thane's most connected junctions, bridging Pokhran Road, Ghodbunder Road, and the Eastern Express Highway.",
    connectivity: "Eastern Express Highway, Majiwada Flyover, Mulund/Navi Mumbai link",
  },
  {
    slug: "manpada",
    locality: "Manpada",
    city: "Thane",
    state: "Maharashtra",
    country: "India",
    description:
      "Manpada blends spacious residential enclaves with swift access to shopping, dining, and the Eastern Express Highway.",
    connectivity: "Ghodbunder Road junction, retail malls, medical centres",
  },
  {
    slug: "pokhran-road",
    locality: "Pokhran Road",
    city: "Thane",
    state: "Maharashtra",
    country: "India",
    description:
      "Pokhran Road is admired for its calmer residential vibe, proximity to schools, and green views towards Yeoor hills and Upvan.",
    connectivity: "Upvan Lake, Yeoor Hills foothills, central Thane West",
  },
];

const amenitiesSeed = [
  "Parking",
  "Lift",
  "Security",
  "Gym",
  "Swimming pool",
  "Garden",
  "Clubhouse",
  "Power backup",
];

const propertiesSeed = [
  {
    referenceId: "SM001",
    slug: "serene-heights-2bhk",
    title: "Serene Heights Residence",
    locationSlug: "hiranandani-estate",
    address: "Hiranandani Estate, Thane West",
    category: "RESIDENTIAL" as const,
    propertyType: "APARTMENT" as const,
    listingPurpose: "SALE" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "SEMI_FURNISHED" as const,
    price: 14800000,
    bedrooms: 2,
    bathrooms: 2,
    area: 915,
    floorNumber: 14,
    totalFloors: 28,
    facing: "East",
    parkingSpaces: 1,
    parkingType: "Covered",
    isFeatured: true,
    highlights: [
      "Cross-ventilated living and dining deck",
      "Walkable access to township retail and gardens",
      "Well-maintained tower with concierge lobby",
    ],
    amenities: ["Parking", "Lift", "Security", "Gym", "Swimming pool", "Clubhouse"],
    images: [
      photo("photo-1600607687939-ce8a6c25118c"),
      photo("photo-1600607687920-4e2a09cf159d"),
      photo("photo-1600566753086-00f18fb6b3ea"),
      photo("photo-1600210492486-724fe5c67fb0"),
    ],
    description:
      "A beautifully proportioned two-bedroom residence in the heart of Hiranandani Estate. Generous daylight streams into the living pavilion, paired with warm wood finishes, serene neighbourhood views, and effortless access to everyday essentials.",
    date: "2026-11-20T00:00:00.000Z",
  },
  {
    referenceId: "SM002",
    slug: "the-palm-villa",
    title: "The Palm Villa",
    locationSlug: "manpada",
    address: "Manpada, Thane",
    category: "RESIDENTIAL" as const,
    propertyType: "VILLA" as const,
    listingPurpose: "SALE" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "UNFURNISHED" as const,
    price: 38500000,
    bedrooms: 4,
    bathrooms: 4,
    area: 2480,
    floorNumber: 0,
    totalFloors: 2,
    facing: "North-East",
    parkingSpaces: 2,
    parkingType: "Covered",
    isFeatured: true,
    highlights: [
      "Private landscaped courtyard and sit-out terrace",
      "Double-height formal living room",
      "Gated low-density residential enclave",
    ],
    amenities: ["Parking", "Garden", "Security", "Power backup"],
    images: [
      photo("photo-1600585154340-be6161a56a0c"),
      photo("photo-1600607687644-c7171b42498f"),
      photo("photo-1600566753190-17f0baa2a6c3"),
      photo("photo-1600585154526-990dced4db0d"),
    ],
    description:
      "An independent four-bedroom villa offering calm outdoor spaces, generous entertaining volumes, and complete residential privacy. Thoughtfully sited within a quiet Manpada pocket while staying well-connected to Thane's main arterial corridors.",
    date: "2026-11-12T00:00:00.000Z",
  },
  {
    referenceId: "SM003",
    slug: "urban-nest-1bhk",
    title: "Urban Nest",
    locationSlug: "majiwada",
    address: "Majiwada, Thane",
    category: "RESIDENTIAL" as const,
    propertyType: "APARTMENT" as const,
    listingPurpose: "RENT" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "FURNISHED" as const,
    price: 26000,
    bedrooms: 1,
    bathrooms: 1,
    area: 585,
    floorNumber: 9,
    totalFloors: 24,
    facing: "West",
    parkingSpaces: 1,
    parkingType: "Open",
    isFeatured: true,
    highlights: [
      "Fully furnished with modular kitchen and wardrobes",
      "Minutes from Majiwada junction & expressway",
      "Ideal for professionals or couples",
    ],
    amenities: ["Parking", "Lift", "Security", "Gym"],
    images: [
      photo("photo-1600210492486-724fe5c67fb0"),
      photo("photo-1600607687920-4e2a09cf159d"),
      photo("photo-1600566753086-00f18fb6b3ea"),
    ],
    description:
      "A bright, move-in-ready one-bedroom apartment with crisp contemporary furnishings, smart storage planning, and quick access to Majiwada's everyday conveniences, business parks, and transit links.",
    date: "2026-12-01T00:00:00.000Z",
  },
  {
    referenceId: "SM004",
    slug: "skyline-residences-3bhk",
    title: "Skyline Residences",
    locationSlug: "ghodbunder-road",
    address: "Ghodbunder Road, Thane",
    category: "RESIDENTIAL" as const,
    propertyType: "APARTMENT" as const,
    listingPurpose: "SALE" as const,
    availability: "UNDER_CONSTRUCTION" as const,
    furnishing: "SEMI_FURNISHED" as const,
    price: 21900000,
    bedrooms: 3,
    bathrooms: 3,
    area: 1420,
    floorNumber: 21,
    totalFloors: 34,
    facing: "East",
    parkingSpaces: 2,
    parkingType: "Covered",
    isFeatured: true,
    highlights: [
      "Expansive deck overlooking the green horizon",
      "En-suite bedrooms with dedicated utility space",
      "Clubhouse, lap pool, and landscaped podium",
    ],
    amenities: ["Parking", "Lift", "Security", "Gym", "Swimming pool", "Garden"],
    images: [
      photo("photo-1600607687920-4e2a09cf159d"),
      photo("photo-1600566753086-00f18fb6b3ea"),
      photo("photo-1600607687939-ce8a6c25118c"),
    ],
    description:
      "A contemporary three-bedroom home along Ghodbunder Road designed around natural light, generous room proportions, and calm family living — framed by modern podium amenities and open views.",
    date: "2026-10-18T00:00:00.000Z",
  },
  {
    referenceId: "SM005",
    slug: "lakeview-courtyard",
    title: "Lakeview Courtyard",
    locationSlug: "pokhran-road",
    address: "Pokhran Road, Thane",
    category: "RESIDENTIAL" as const,
    propertyType: "APARTMENT" as const,
    listingPurpose: "SALE" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "UNFURNISHED" as const,
    price: 17200000,
    bedrooms: 2,
    bathrooms: 2,
    area: 1080,
    floorNumber: 11,
    totalFloors: 22,
    facing: "North",
    parkingSpaces: 1,
    parkingType: "Covered",
    isFeatured: true,
    highlights: [
      "Spacious 1,080 sq.ft. carpet layout with wide balcony",
      "Close to Yeoor foothills and Upvan Lake",
      "Quiet residential society with lush grounds",
    ],
    amenities: ["Parking", "Lift", "Security", "Garden", "Clubhouse"],
    images: [
      photo("photo-1600566753190-17f0baa2a6c3"),
      photo("photo-1600607687644-c7171b42498f"),
      photo("photo-1600210492486-724fe5c67fb0"),
    ],
    description:
      "A warm and welcoming two-bedroom residence in one of Thane's most sought-after leafy pockets. Generous interior proportions offer a blank canvas to shape your ideal family home.",
    date: "2026-09-29T00:00:00.000Z",
  },
  {
    referenceId: "SM006",
    slug: "commercial-studio-majiwada",
    title: "Commercial Studio Suite",
    locationSlug: "majiwada",
    address: "Majiwada, Thane",
    category: "COMMERCIAL" as const,
    propertyType: "OFFICE" as const,
    listingPurpose: "RENT" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "SEMI_FURNISHED" as const,
    price: 68000,
    bedrooms: 0,
    bathrooms: 1,
    area: 820,
    floorNumber: 6,
    totalFloors: 14,
    facing: "East",
    parkingSpaces: 1,
    parkingType: "Reserved",
    isFeatured: true,
    highlights: [
      "Reception desk, glass cabin, and open workstation floor",
      "Direct access to Eastern Express Highway corridor",
      "Professional commercial tower with power backup",
    ],
    amenities: ["Parking", "Lift", "Security", "Power backup"],
    images: [
      photo("photo-1497366754035-f200968a6e72"),
      photo("photo-1497366811353-6870744d04b2"),
      photo("photo-1486406146926-c627a92ad1ab"),
    ],
    description:
      "A flexible commercial workspace suited for boutique studios, advisory practices, and growing teams seeking strong highway visibility and a refined building address in Majiwada.",
    date: "2026-11-05T00:00:00.000Z",
  },
  {
    referenceId: "SM007",
    slug: "garden-view-2bhk",
    title: "Garden View Apartment",
    locationSlug: "thane-west",
    address: "Thane West",
    category: "RESIDENTIAL" as const,
    propertyType: "APARTMENT" as const,
    listingPurpose: "SALE" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "FURNISHED" as const,
    price: 11200000,
    bedrooms: 2,
    bathrooms: 2,
    area: 870,
    floorNumber: 7,
    totalFloors: 18,
    facing: "South-East",
    parkingSpaces: 1,
    parkingType: "Covered",
    isFeatured: false,
    highlights: [
      "Overlooks quiet internal landscaped garden",
      "Tastefully furnished and ready for immediate handover",
      "Easy access to schools, markets, and station",
    ],
    amenities: ["Parking", "Lift", "Security", "Garden"],
    images: [
      photo("photo-1600585154526-990dced4db0d"),
      photo("photo-1600210492486-724fe5c67fb0"),
      photo("photo-1600607687939-ce8a6c25118c"),
    ],
    description:
      "An inviting, furnished two-bedroom apartment with a practical floor plan and a peaceful green outlook in central Thane West — thoughtfully maintained and ready to move into.",
    date: "2026-08-17T00:00:00.000Z",
  },
  {
    referenceId: "SM008",
    slug: "estate-corner-shop",
    title: "Estate Corner Retail",
    locationSlug: "hiranandani-estate",
    address: "Hiranandani Estate, Thane",
    category: "COMMERCIAL" as const,
    propertyType: "SHOP" as const,
    listingPurpose: "RENT" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "UNFURNISHED" as const,
    price: 95000,
    bedrooms: 0,
    bathrooms: 1,
    area: 640,
    floorNumber: 0,
    totalFloors: 12,
    facing: "Main Street",
    parkingSpaces: 0,
    parkingType: "Visitor Parking",
    isFeatured: false,
    highlights: [
      "High-visibility corner glass frontage",
      "Established residential footfall catchment",
      "Suitable for cafe, clinic, salon, or boutique retail",
    ],
    amenities: ["Parking", "Security", "Power backup"],
    images: [
      photo("photo-1497366811353-6870744d04b2"),
      photo("photo-1497366754035-f200968a6e72"),
      photo("photo-1486406146926-c627a92ad1ab"),
    ],
    description:
      "A prominent ground-floor retail opportunity positioned along a bustling street in Hiranandani Estate, benefiting from a mature residential catchment and strong daily visibility.",
    date: "2026-07-11T00:00:00.000Z",
  },
  {
    referenceId: "SM009",
    slug: "manpada-family-home",
    title: "Manpada Family Home",
    locationSlug: "manpada",
    address: "Manpada, Thane",
    category: "RESIDENTIAL" as const,
    propertyType: "APARTMENT" as const,
    listingPurpose: "SALE" as const,
    availability: "READY_TO_MOVE" as const,
    furnishing: "SEMI_FURNISHED" as const,
    price: 28500000,
    bedrooms: 4,
    bathrooms: 4,
    area: 1880,
    floorNumber: 18,
    totalFloors: 30,
    facing: "East",
    parkingSpaces: 2,
    parkingType: "Covered",
    isFeatured: false,
    highlights: [
      "Distinct entertaining and private bedroom wings",
      "Floor-to-ceiling glazing with panoramic skyline views",
      "Full-service residential complex with pool and gym",
    ],
    amenities: ["Parking", "Lift", "Security", "Gym", "Swimming pool"],
    images: [
      photo("photo-1600607687644-c7171b42498f"),
      photo("photo-1600566753190-17f0baa2a6c3"),
      photo("photo-1600585154340-be6161a56a0c"),
    ],
    description:
      "A generously scaled four-bedroom family residence offering distinct formal living and private zones, expansive daylight, and a well-connected Manpada address suited for long-term living.",
    date: "2026-12-05T00:00:00.000Z",
  },
  {
    referenceId: "SM010",
    slug: "ghodbunder-starter-home",
    title: "The Grove Residences",
    locationSlug: "ghodbunder-road",
    address: "Ghodbunder Road, Thane",
    category: "RESIDENTIAL" as const,
    propertyType: "APARTMENT" as const,
    listingPurpose: "SALE" as const,
    availability: "UNDER_CONSTRUCTION" as const,
    furnishing: "UNFURNISHED" as const,
    price: 7900000,
    bedrooms: 1,
    bathrooms: 1,
    area: 620,
    floorNumber: 12,
    totalFloors: 26,
    facing: "North-West",
    parkingSpaces: 1,
    parkingType: "Covered",
    isFeatured: false,
    highlights: [
      "Smartly planned 1 BHK with zero wasted corridor area",
      "Thoughtful starter residence or long-term rental option",
      "Positioned inside an upcoming green enclave",
    ],
    amenities: ["Parking", "Lift", "Security", "Gym"],
    images: [
      photo("photo-1600566753086-00f18fb6b3ea"),
      photo("photo-1600607687920-4e2a09cf159d"),
      photo("photo-1600210492486-724fe5c67fb0"),
    ],
    description:
      "An efficient, contemporary one-bedroom residence along a growing residential corridor of Ghodbunder Road — combining thoughtful layout geometry with modern community facilities.",
    date: "2026-06-30T00:00:00.000Z",
  },
];

async function main() {
  console.log("Seeding SiteSettings...");
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  console.log("Seeding Locations...");
  const locationMap = new Map<string, string>();
  for (const loc of locationsSeed) {
    const existing = await prisma.location.findFirst({
      where: {
        OR: [
          { slug: loc.slug },
          { locality: { equals: loc.locality, mode: "insensitive" } },
        ],
      },
    });
    if (existing) {
      const updated = await prisma.location.update({
        where: { id: existing.id },
        data: {
          slug: loc.slug,
          description: existing.description || loc.description,
          connectivity: existing.connectivity || loc.connectivity,
        },
      });
      locationMap.set(loc.slug, updated.id);
    } else {
      const created = await prisma.location.create({ data: loc });
      locationMap.set(loc.slug, created.id);
    }
  }

  console.log("Seeding Amenities...");
  const amenityMap = new Map<string, string>();
  for (const name of amenitiesSeed) {
    const a = await prisma.amenity.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    amenityMap.set(name, a.id);
  }

  console.log("Seeding Properties (idempotent)...");
  let inserted = 0;
  for (const p of propertiesSeed) {
    const exists = await prisma.property.findUnique({
      where: { referenceId: p.referenceId },
      select: { id: true },
    });
    if (exists) continue;

    const locationId = locationMap.get(p.locationSlug);
    if (!locationId) continue;

    await prisma.property.create({
      data: {
        referenceId: p.referenceId,
        slug: p.slug,
        title: p.title,
        description: p.description,
        highlights: p.highlights,
        category: p.category,
        propertyType: p.propertyType,
        listingPurpose: p.listingPurpose,
        availability: p.availability,
        furnishing: p.furnishing,
        price: p.price,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        area: p.area,
        floorNumber: p.floorNumber,
        totalFloors: p.totalFloors,
        facing: p.facing,
        parkingSpaces: p.parkingSpaces,
        parkingType: p.parkingType,
        address: p.address,
        status: "PUBLISHED",
        isFeatured: p.isFeatured,
        publishedAt: new Date(p.date),
        locationId,
        images: {
          create: p.images.map((url, idx) => ({
            storageKey: `url:${p.referenceId}-${idx}-${crypto.randomUUID().slice(0, 8)}`,
            imageUrl: url,
            altText: `${p.title} view ${idx + 1}`,
            provider: "URL",
            isPrimary: idx === 0,
            displayOrder: idx,
          })),
        },
        amenities: {
          create: p.amenities
            .map((name) => amenityMap.get(name))
            .filter((id): id is string => Boolean(id))
            .map((amenityId) => ({ amenityId })),
        },
      },
    });
    inserted += 1;
  }

  console.log(`Seed complete. Inserted ${inserted} new properties (existing preserved).`);
}

main()
  .catch((err) => {
    console.error("Property seeding failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
