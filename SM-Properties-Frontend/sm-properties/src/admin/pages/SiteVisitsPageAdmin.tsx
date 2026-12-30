import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  Clock,
  CheckCircle2,
  ClipboardList,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Phone,
  Mail,
  User,
  Building2,
} from 'lucide-react'
import {
  siteVisitService,
  type AdminSiteVisit,
  type SiteVisitInput,
  type SiteVisitStatus,
} from '../services/siteVisitService'

const statusStyles: Record<SiteVisitStatus, string> = {
  REQUESTED: 'bg-blue-50 text-blue-700',
  SCHEDULED: 'bg-amber-50 text-amber-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-red-50 text-red-700',
}

const emptyForm: SiteVisitInput = {
  customerName: '',
  email: '',
  phone: '',
  propertyTitle: '',
  propertyReference: '',
  propertyId: '',
  visitDate: '',
  visitTime: '',
  status: 'SCHEDULED',
  notes: '',
}

function formatDate(value: string) {
  if (!value) return 'Not scheduled'
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function SiteVisitsPageAdmin() {
  const [visits, setVisits] = useState<AdminSiteVisit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selected, setSelected] = useState<AdminSiteVisit | null>(null)
  const [editing, setEditing] = useState<AdminSiteVisit | null>(null)
  const [showForm, setShowForm] = useState(false)

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      setVisits(await siteVisitService.getAll())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load site visits.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim()
    return visits.filter((visit) => {
      const matchesSearch =
        !query ||
        visit.customerName.toLowerCase().includes(query) ||
        visit.phone.toLowerCase().includes(query) ||
        visit.email.toLowerCase().includes(query) ||
        visit.propertyTitle.toLowerCase().includes(query) ||
        visit.propertyReference.toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'ALL' || visit.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [visits, search, statusFilter])

  const stats = [
    {
      label: 'Total Visits',
      value: visits.length,
      icon: ClipboardList,
      color: 'bg-gray-100 text-gray-700',
    },
    {
      label: 'Requested',
      value: visits.filter((v) => v.status === 'REQUESTED').length,
      icon: Clock,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Scheduled',
      value: visits.filter((v) => v.status === 'SCHEDULED').length,
      icon: CalendarDays,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Completed',
      value: visits.filter((v) => v.status === 'COMPLETED').length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700',
    },
  ]

  async function updateStatus(id: string, status: SiteVisitStatus) {
    try {
      const updated = await siteVisitService.updateStatus(id, status)
      setVisits((list) => list.map((v) => (v.id === id ? updated : v)))
      setSelected((cur) => (cur?.id === id ? updated : cur))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.')
    }
  }

  function openCreateForm() {
    setEditing(null)
    setShowForm(true)
  }

  function openEditForm(visit: AdminSiteVisit) {
    setEditing(visit)
    setShowForm(true)
    setSelected(null)
  }

  async function saveVisit(input: SiteVisitInput) {
    setError('')
    try {
      if (editing) {
        const updated = await siteVisitService.update(editing.id, input)
        setVisits((list) => list.map((v) => (v.id === editing.id ? updated : v)))
      } else {
        const created = await siteVisitService.create(input)
        setVisits((list) => [created, ...list])
      }
      setShowForm(false)
      setEditing(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save site visit.')
    }
  }

  async function deleteVisit(id: string) {
    if (!window.confirm('Delete this site visit permanently?')) return
    try {
      await siteVisitService.delete(id)
      setVisits((list) => list.filter((v) => v.id !== id))
      setSelected(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete site visit.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Site Visits</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review visit requests and manage scheduled property walkthroughs.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
        >
          <Plus size={17} /> Add Site Visit
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <span className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, phone or property..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          >
            <option value="ALL">All statuses</option>
            <option value="REQUESTED">Requested</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="px-6 py-16 text-center text-sm text-gray-500">
            Loading site visits...
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CalendarDays className="mx-auto text-gray-300" size={34} />
            <p className="mt-3 font-medium text-gray-700">No site visits found</p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or add a new site visit.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Property</th>
                  <th className="px-5 py-3 font-medium">Visit Date</th>
                  <th className="px-5 py-3 font-medium">Time</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((visit) => (
                  <tr key={visit.id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{visit.customerName}</p>
                      <p className="mt-1 text-xs text-gray-500">{visit.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-800">{visit.propertyTitle}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {visit.propertyReference}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(visit.visitDate)}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {visit.visitTime || '—'}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[visit.status]}`}
                      >
                        {visit.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelected(visit)}
                          title="View visit"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openEditForm(visit)}
                          title="Edit visit"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => void deleteVisit(visit.id)}
                          title="Delete visit"
                          className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Site Visit Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">ID: {selected.id}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Customer information
                </p>
                <div className="space-y-3">
                  <Detail icon={<User size={17} />} value={selected.customerName} />
                  <Detail icon={<Phone size={17} />} value={selected.phone} />
                  <Detail
                    icon={<Mail size={17} />}
                    value={selected.email || 'No email provided'}
                  />
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Property
                </p>
                <Detail
                  icon={<Building2 size={17} />}
                  value={`${selected.propertyTitle} (${selected.propertyReference})`}
                />
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Visit schedule
                </p>
                <div className="space-y-3">
                  <Detail
                    icon={<CalendarDays size={17} />}
                    value={formatDate(selected.visitDate)}
                  />
                  <Detail
                    icon={<Clock size={17} />}
                    value={selected.visitTime || 'Time not set'}
                  />
                </div>
              </div>

              {selected.message && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Customer message
                  </p>
                  <div className="rounded-lg bg-blue-50/60 p-4 text-sm leading-6 text-gray-700">
                    {selected.message}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Internal notes
                </p>
                <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                  {selected.notes || 'No notes added.'}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Update visit status
                </label>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    void updateStatus(
                      selected.id,
                      e.target.value as SiteVisitStatus
                    )
                  }
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
                >
                  <option value="REQUESTED">Requested</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
                >
                  <Phone size={15} /> Call customer
                </a>
                <button
                  onClick={() => openEditForm(selected)}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={15} /> Edit visit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <VisitForm
          visit={editing}
          onClose={() => {
            setShowForm(false)
            setEditing(null)
          }}
          onSave={saveVisit}
        />
      )}
    </div>
  )
}

function Detail({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-gray-700">
      <span className="text-gray-400">{icon}</span>
      <span>{value}</span>
    </div>
  )
}

function VisitForm({
  visit,
  onClose,
  onSave,
}: {
  visit: AdminSiteVisit | null
  onClose: () => void
  onSave: (input: SiteVisitInput) => Promise<void>
}) {
  const [form, setForm] = useState<SiteVisitInput>(
    visit
      ? {
          customerName: visit.customerName,
          email: visit.email,
          phone: visit.phone,
          propertyTitle: visit.propertyTitle,
          propertyReference: visit.propertyReference === '—' ? '' : visit.propertyReference,
          propertyId: visit.propertyId,
          visitDate: visit.visitDate,
          visitTime: visit.visitTime,
          status: visit.status,
          notes: visit.notes,
        }
      : { ...emptyForm }
  )
  const [saving, setSaving] = useState(false)

  function update<K extends keyof SiteVisitInput>(key: K, value: SiteVisitInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {visit ? 'Edit Site Visit' : 'Add Site Visit'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Enter customer and visit details.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={(e) => void submit(e)} className="space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Customer name *">
              <input
                required
                value={form.customerName}
                onChange={(e) => update('customerName', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                placeholder="Full name"
              />
            </FormField>
            <FormField label="Phone number *">
              <input
                required
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                placeholder="+91..."
              />
            </FormField>
            <FormField label="Email address">
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                placeholder="customer@example.com"
              />
            </FormField>
            <FormField label="Property reference ID">
              <input
                value={form.propertyReference}
                onChange={(e) => update('propertyReference', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                placeholder="e.g. SM001"
              />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Property title *">
                <input
                  required
                  value={form.propertyTitle}
                  onChange={(e) => update('propertyTitle', e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  placeholder="Property name"
                />
              </FormField>
            </div>
            <FormField label="Visit date *">
              <input
                required
                type="date"
                value={form.visitDate}
                onChange={(e) => update('visitDate', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </FormField>
            <FormField label="Visit time">
              <input
                type="time"
                value={form.visitTime}
                onChange={(e) => update('visitTime', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </FormField>
            <FormField label="Status">
              <select
                value={form.status}
                onChange={(e) => update('status', e.target.value as SiteVisitStatus)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              >
                <option value="REQUESTED">Requested</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </FormField>
          </div>

          <FormField label="Internal notes">
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              placeholder="Add relevant visit instructions or notes..."
            />
          </FormField>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              disabled={saving}
              type="submit"
              className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
            >
              {saving ? 'Saving...' : visit ? 'Save Changes' : 'Create Site Visit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  )
}
