
import { useEffect, useState } from 'react'
import {
  Settings,
  Building2,
  User,
  Bell,
  Globe,
  Save,
  CheckCircle2,
} from 'lucide-react'

const STORAGE_KEY = 'sm_admin_settings_v1'

type SettingsData = {
  businessName: string
  businessEmail: string
  businessPhone: string
  businessAddress: string
  adminName: string
  adminEmail: string
  notifications: {
    enquiries: boolean
    siteVisits: boolean
    ownerSubmissions: boolean
  }
  website: {
    showFeaturedProperties: boolean
    showTestimonials: boolean
    maintenanceMode: boolean
  }
}

const defaultSettings: SettingsData = {
  businessName: 'SM Properties',
  businessEmail: 'contact@smproperties.in',
  businessPhone: '',
  businessAddress: '',
  adminName: 'Administrator',
  adminEmail: 'admin@smproperties.in',
  notifications: {
    enquiries: true,
    siteVisits: true,
    ownerSubmissions: true,
  },
  website: {
    showFeaturedProperties: true,
    showTestimonials: true,
    maintenanceMode: false,
  },
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)

      if (stored) {
        const parsed = JSON.parse(stored)

        setSettings({
          ...defaultSettings,
          ...parsed,
          notifications: {
            ...defaultSettings.notifications,
            ...parsed.notifications,
          },
          website: {
            ...defaultSettings.website,
            ...parsed.website,
          },
        })
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }, [])

  const updateField = (
    field: keyof SettingsData,
    value: string
  ) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }))
    setSaved(false)
  }

  const updatePreference = (
    section: 'notifications' | 'website',
    field: string,
    value: boolean
  ) => {
    setSettings((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }))
    setSaved(false)
  }

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      setSaved(true)
    } catch (error) {
      console.error('Failed to save settings:', error)
      alert('Unable to save settings. Please try again.')
    }
  }

  return (
    <div className="space-y-7 max-w-5xl">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your business details and admin preferences.
        </p>
      </div>

      {/* Business Information */}
      <SettingsSection
        icon={<Building2 size={19} />}
        title="Business Information"
        description="Manage the contact information displayed for your business."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Business Name"
            value={settings.businessName}
            onChange={(value) => updateField('businessName', value)}
          />

          <FormField
            label="Business Email"
            type="email"
            value={settings.businessEmail}
            onChange={(value) => updateField('businessEmail', value)}
          />

          <FormField
            label="Business Phone"
            value={settings.businessPhone}
            onChange={(value) => updateField('businessPhone', value)}
            placeholder="Enter contact number"
          />

          <FormField
            label="Business Address"
            value={settings.businessAddress}
            onChange={(value) => updateField('businessAddress', value)}
            placeholder="Enter business address"
          />
        </div>
      </SettingsSection>

      {/* Admin Profile */}
      <SettingsSection
        icon={<User size={19} />}
        title="Admin Profile"
        description="Manage the administrator's display information."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Admin Name"
            value={settings.adminName}
            onChange={(value) => updateField('adminName', value)}
          />

          <FormField
            label="Admin Email"
            type="email"
            value={settings.adminEmail}
            onChange={(value) => updateField('adminEmail', value)}
          />
        </div>

        <p className="mt-4 text-xs text-gray-400">
          These fields only update the saved profile information.
          They do not change your login credentials.
        </p>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection
        icon={<Bell size={19} />}
        title="Notification Preferences"
        description="Choose which activities you want to receive notifications for."
      >
        <div className="space-y-4">
          <ToggleRow
            title="New Enquiries"
            description="Notifications when customers submit property enquiries."
            checked={settings.notifications.enquiries}
            onChange={(value) =>
              updatePreference('notifications', 'enquiries', value)
            }
          />

          <ToggleRow
            title="Site Visit Requests"
            description="Notifications when customers request property visits."
            checked={settings.notifications.siteVisits}
            onChange={(value) =>
              updatePreference('notifications', 'siteVisits', value)
            }
          />

          <ToggleRow
            title="Owner Submissions"
            description="Notifications when owners submit properties for listing."
            checked={settings.notifications.ownerSubmissions}
            onChange={(value) =>
              updatePreference('notifications', 'ownerSubmissions', value)
            }
          />
        </div>
      </SettingsSection>

      {/* Website Preferences */}
      <SettingsSection
        icon={<Globe size={19} />}
        title="Website Preferences"
        description="Manage selected public website display preferences."
      >
        <div className="space-y-4">
          <ToggleRow
            title="Featured Properties"
            description="Enable the featured properties section on the website."
            checked={settings.website.showFeaturedProperties}
            onChange={(value) =>
              updatePreference('website', 'showFeaturedProperties', value)
            }
          />

          <ToggleRow
            title="Testimonials"
            description="Enable the testimonials section on the website."
            checked={settings.website.showTestimonials}
            onChange={(value) =>
              updatePreference('website', 'showTestimonials', value)
            }
          />

          <ToggleRow
            title="Maintenance Mode"
            description="Preference flag for temporarily disabling public website access."
            checked={settings.website.maintenanceMode}
            onChange={(value) =>
              updatePreference('website', 'maintenanceMode', value)
            }
          />

          <p className="text-xs text-amber-700 bg-amber-50 rounded-lg p-3">
            These website preferences are currently saved in this browser.
            They will not affect the public website until backend integration
            is implemented.
          </p>
        </div>
      </SettingsSection>

      {/* Save */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-sm">
          {saved && (
            <span className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 size={17} />
              Settings saved successfully.
            </span>
          )}
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29483a] px-5 py-3 text-sm font-medium text-white hover:bg-[#20392e] transition"
        >
          <Save size={17} />
          Save Changes
        </button>
      </div>
    </div>
  )
}

function SettingsSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="mb-6 flex items-start gap-3 border-b border-gray-100 pb-5">
        <div className="rounded-lg bg-[#eaf0eb] p-2.5 text-[#29483a]">
          {icon}
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
      </div>

      {children}
    </section>
  )
}

function FormField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  placeholder?: string
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#29483a] focus:ring-1 focus:ring-[#29483a]"
      />
    </div>
  )
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-800">{title}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? 'bg-[#29483a]' : 'bg-gray-300'
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}
