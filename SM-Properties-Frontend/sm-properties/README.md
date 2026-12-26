# SM Properties — Public Website Frontend

A responsive React + Vite + TypeScript real-estate website frontend branded for **SM Properties**, represented by **Shreyas Mahajan**.

## Included
- Homepage with editorial hero, featured listings, service overview, locality shortcuts and owner CTA
- Properties catalogue with working client-side search, combined filters, sorting and URL query synchronization
- Dynamic property detail pages with image gallery and enquiry flow
- Services overview and dynamic service detail pages
- About, List Your Property (3-step validated form), Contact and Wishlist pages
- Local-storage wishlist and recently viewed tracking
- WhatsApp contact links
- Responsive layouts and reduced-motion support
- Mock property data and centralized business configuration

## Run locally
Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```

## Customize business details
Edit `src/config.ts`. Replace:
- Phone and WhatsApp number (currently a placeholder)
- Email and address
- Hero content and imagery
- Service areas and brand settings

Property demo data is in `src/data.ts`.

## Images
The demo uses Unsplash image URLs. For a client launch, replace them with licensed images supplied by the business or images you have permission to use. For production reliability, download and host approved image assets locally or through a managed image CDN.

## Important frontend-only limitation
Forms validate in the browser and display demo confirmation states. They do **not** send or store leads. The property catalogue is powered by mock data. No backend, admin panel, authentication or database is included, as requested. Connect these frontend service flows to Express + PostgreSQL + Prisma in the next phase.

## Suggested next backend integration
- `GET /api/properties` with the existing query parameters
- `GET /api/properties/:slug`
- `POST /api/enquiries`
- `POST /api/property-owner-leads`
- `POST /api/appointments`

Keep the UI components and replace the mock service functions/data source with API calls.
