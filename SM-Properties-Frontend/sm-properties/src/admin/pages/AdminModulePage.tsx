
import { useLocation } from 'react-router-dom'

const moduleDetails: Record<string, { title: string; description: string }> = {
  properties: {
    title: 'Property Listings',
    description: 'Add, edit, publish and manage your property inventory.'
  },
  enquiries: {
    title: 'Contact Enquiries',
    description: 'View and manage enquiries received from customers.'
  },
  'site-visits': {
    title: 'Site Visit Requests',
    description: 'Review requests and manage property visit schedules.'
  },
  'owner-submissions': {
    title: 'Owner Submissions',
    description: 'Review property submissions received from owners.'
  },
  settings: {
    title: 'Settings',
    description: 'Manage your administrator account and preferences.'
  }
}

export default function AdminModulePage() {
  const location = useLocation()
  const moduleName = location.pathname.split('/').filter(Boolean).pop() || ''
  const details = moduleDetails[moduleName]

  if (!details) {
    return <div>Page not found.</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          {details.title}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {details.description}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
        <p className="text-gray-700 font-medium">
          {details.title} management
        </p>
        <p className="text-sm text-gray-500 mt-2">
          This module will be implemented next.
        </p>
      </div>
    </div>
  )
}
