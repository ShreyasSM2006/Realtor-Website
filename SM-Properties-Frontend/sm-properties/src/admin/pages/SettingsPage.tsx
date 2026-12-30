import { useEffect, useState } from 'react'
import {
  Building2,
  User,
  Bell,
  Globe,
  Save,
  CheckCircle2,
  LockKeyhole,
} from 'lucide-react'
import {
  dashboardService,
  type SiteSettingsRecord,
} from '../services/dashboardService'
import { useAdminAuth } from '../AdminAuthContext'

export default function SettingsPage() {
  const { admin, updateProfile, updatePassword } = useAdminAuth()

  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const [error, setError] = useState('')

  const [adminName, setAdminName] = useState(admin?.name || '')
  const [adminEmail, setAdminEmail] = useState(admin?.email || '')
  const [profileMsg, setProfileMsg] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordMsg, setPasswordMsg] = useState('')

  useEffect(() => {
    setAdminName(admin?.name || '')
    setAdminEmail(admin?.email || '')
  }, [admin])

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const data = await dashboardService.getSettings()
        if (active) setSettings(data)
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load settings.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  const updateField = <K extends keyof SiteSettingsRecord>(
    field: K,
    value: SiteSettingsRecord[K]
  ) => {
    setSettings((prev) => (prev ? { ...prev, [field]: value } : prev))
    setSavedMsg('')
  }

  const handleSaveSettings = async () => {
    if (!settings) return
    setSaving(true)
    setError('')
    setSavedMsg('')
    try {
      const updated = await dashboardService.saveSettings({
        businessName: settings.businessName,
        representativeName: settings.representativeName,
        businessEmail: settings.businessEmail,
        businessPhone: settings.businessPhone,
        whatsappNumber: settings.whatsappNumber,
        businessAddress: settings.businessAddress,
        businessHours: settings.businessHours,
        notifyEnquiries: settings.notifyEnquiries,
        notifySiteVisits: settings.notifySiteVisits,
        notifyOwnerSubmissions: settings.notifyOwnerSubmissions,
        showFeaturedProperties: settings.showFeaturedProperties,
        showTestimonials: settings.showTestimonials,
        maintenanceMode: settings.maintenanceMode,
      })
      setSettings(updated)
      setSavedMsg('Settings saved to database.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setProfileMsg('')
    try {
      await updateProfile(adminName, adminEmail)
      setProfileMsg('Admin profile updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.')
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setPasswordMsg('')
    if (newPassword.length < 12) {
      setError('New password must be at least 12 characters long.')
      return
    }
    try {
      await updatePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setPasswordMsg('Password updated successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.')
    }
  }

  if (loading || !settings) {
    return (
      <div className="p-12 text-center text-sm text-gray-500">
        Loading settings...
      </div>
    )
  }

  return (
    <div className="space-y-7 max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Persisted directly to Neon PostgreSQL — public business info and display toggles update the live website.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Business Information */}
      <SettingsSection
        icon={<Building2 size={19} />}
        title="Business Information"
        description="Contact information displayed across the public website and footer."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Business Name"
            value={settings.businessName}
            onChange={(value) => updateField('businessName', value)}
          />
          <FormField
            label="Representative Name"
            value={settings.representativeName}
            onChange={(value) => updateField('representativeName', value)}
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
            placeholder="+91 ..."
          />
          <FormField
            label="WhatsApp Number (digits only)"
            value={settings.whatsappNumber}
            onChange={(value) => updateField('whatsappNumber', value)}
            placeholder="919000000000"
          />
          <FormField
            label="Hours"
            value={settings.businessHours}
            onChange={(value) => updateField('businessHours', value)}
          />
          <div className="md:col-span-2">
            <FormField
              label="Business Address"
              value={settings.businessAddress}
              onChange={(value) => updateField('businessAddress', value)}
              placeholder="Thane West, Maharashtra, India"
            />
          </div>
        </div>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection
        icon={<Bell size={19} />}
        title="Notification Preferences"
        description="Track preferred notification triggers (email delivery can be wired later)."
      >
        <div className="space-y-4">
          <ToggleRow
            title="New Enquiries"
            description="Flag when customers submit property enquiries."
            checked={settings.notifyEnquiries}
            onChange={(value) => updateField('notifyEnquiries', value)}
          />
          <ToggleRow
            title="Site Visit Requests"
            description="Flag when customers request property visits."
            checked={settings.notifySiteVisits}
            onChange={(value) => updateField('notifySiteVisits', value)}
          />
          <ToggleRow
            title="Owner Submissions"
            description="Flag when owners submit properties for review."
            checked={settings.notifyOwnerSubmissions}
            onChange={(value) => updateField('notifyOwnerSubmissions', value)}
          />
        </div>
      </SettingsSection>

      {/* Website Preferences */}
      <SettingsSection
        icon={<Globe size={19} />}
        title="Website Display Controls"
        description="These toggles directly affect the live public homepage."
      >
        <div className="space-y-4">
          <ToggleRow
            title="Featured Properties"
            description="Show the featured properties section on the homepage."
            checked={settings.showFeaturedProperties}
            onChange={(value) => updateField('showFeaturedProperties', value)}
          />
          <ToggleRow
            title="Testimonials"
            description="Show client perspective quotes on the homepage."
            checked={settings.showTestimonials}
            onChange={(value) => updateField('showTestimonials', value)}
          />
          <ToggleRow
            title="Maintenance Banner"
            description="Display a temporary maintenance notice on the public site."
            checked={settings.maintenanceMode}
            onChange={(value) => updateField('maintenanceMode', value)}
          />
        </div>
      </SettingsSection>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-sm">
          {savedMsg && (
            <span className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 size={17} /> {savedMsg}
            </span>
          )}
        </div>
        <button
          disabled={saving}
          onClick={() => void handleSaveSettings()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29483a] px-5 py-3 text-sm font-medium text-white hover:bg-[#20392e] transition disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? 'Saving...' : 'Save Site Settings'}
        </button>
      </div>

      {/* Admin Profile */}
      <SettingsSection
        icon={<User size={19} />}
        title="Administrator Account"
        description="Updates your real login email and display name in the database."
      >
        <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField label="Admin Name" value={adminName} onChange={setAdminName} />
            <FormField
              label="Admin Login Email"
              type="email"
              value={adminEmail}
              onChange={setAdminEmail}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-emerald-700">{profileMsg}</span>
            <button
              type="submit"
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
            >
              Update Profile
            </button>
          </div>
        </form>
      </SettingsSection>

      {/* Change Password */}
      <SettingsSection
        icon={<LockKeyhole size={19} />}
        title="Change Password"
        description="Update your administrator password (minimum 12 characters)."
      >
        <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={setCurrentPassword}
            />
            <FormField
              label="New Password (12+ chars)"
              type="password"
              value={newPassword}
              onChange={setNewPassword}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-emerald-700">{passwordMsg}</span>
            <button
              type="submit"
              className="rounded-lg bg-[#172b24] px-4 py-2 text-sm font-semibold text-white hover:bg-[#29483a]"
            >
              Change Password
            </button>
          </div>
        </form>
      </SettingsSection>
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
        <div className="rounded-lg bg-[#eaf0eb] p-2.5 text-[#29483a]">{icon}</div>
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
      <label className="mb-2 block text-sm font-medium text-gray-700">{label}</label>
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
