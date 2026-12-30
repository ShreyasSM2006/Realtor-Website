import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  User,
  Phone,
  Mail,
  Building2,
  MapPin,
  CalendarDays,
  IndianRupee,
  Ruler,
  Users,
  Clock,
  CheckCircle2,
  Eye,
  Trash2,
  X,
  FileText,
  ArrowRight,
  Save,
} from 'lucide-react'
import {
  ownerSubmissionService,
  type AdminOwnerSubmission,
  type SubmissionStatus,
} from '../services/ownerSubmissionService'

const statusStyles: Record<SubmissionStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700',
  REVIEWED: 'bg-blue-50 text-blue-700',
  LISTED: 'bg-emerald-50 text-emerald-700',
  REJECTED: 'bg-red-50 text-red-700',
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatPrice(value: number | null) {
  if (value === null) return 'Not provided'
  return `₹${value.toLocaleString('en-IN')}`
}

export default function OwnerSubmissionsPageAdmin() {
  const [submissions, setSubmissions] = useState<AdminOwnerSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selected, setSelected] = useState<AdminOwnerSubmission | null>(null)
  const [notesDraft, setNotesDraft] = useState('')
  const [converting, setConverting] = useState(false)

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      setSubmissions(await ownerSubmissionService.getAll())
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load owner submissions.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  useEffect(() => {
    setNotesDraft(selected?.internalNotes || '')
  }, [selected])

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim()
    return submissions.filter((item) => {
      const matchesSearch =
        !query ||
        item.ownerName.toLowerCase().includes(query) ||
        item.phone.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.propertyTitle.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [submissions, search, statusFilter])

  const stats = [
    {
      label: 'Total Submissions',
      value: submissions.length,
      icon: FileText,
      color: 'bg-gray-100 text-gray-700',
    },
    {
      label: 'Pending Review',
      value: submissions.filter((s) => s.status === 'PENDING').length,
      icon: Clock,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Reviewed',
      value: submissions.filter((s) => s.status === 'REVIEWED').length,
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Listed',
      value: submissions.filter((s) => s.status === 'LISTED').length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700',
    },
  ]

  async function updateStatus(id: string, status: SubmissionStatus) {
    try {
      const updated = await ownerSubmissionService.update(id, { status })
      setSubmissions((list) => list.map((s) => (s.id === id ? updated : s)))
      setSelected((cur) => (cur?.id === id ? updated : cur))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.')
    }
  }

  async function saveNotes() {
    if (!selected) return
    try {
      const updated = await ownerSubmissionService.update(selected.id, {
        internalNotes: notesDraft,
      })
      setSubmissions((list) =>
        list.map((s) => (s.id === selected.id ? updated : s))
      )
      setSelected(updated)
      setNotice('Internal notes saved.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save notes.')
    }
  }

  async function convertToDraft(item: AdminOwnerSubmission) {
    if (
      !window.confirm(
        `Convert "${item.ownerName}" submission into a DRAFT property listing? It will not be published until you review and add images.`
      )
    ) {
      return
    }
    setConverting(true)
    setError('')
    setNotice('')
    try {
      const res = await ownerSubmissionService.convertToDraft(item.id)
      setSubmissions((list) =>
        list.map((s) => (s.id === item.id ? res.submission : s))
      )
      setSelected(res.submission)
      setNotice(
        `Converted into draft listing "${res.property.title}" (${res.property.referenceId}). Open Properties to add photos and publish.`
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to convert submission.'
      )
    } finally {
      setConverting(false)
    }
  }

  async function deleteSubmission(id: string) {
    if (!window.confirm('Delete this owner submission permanently?')) return
    try {
      await ownerSubmissionService.delete(id)
      setSubmissions((list) => list.filter((s) => s.id !== id))
      setSelected(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete submission.'
      )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Owner Submissions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review properties submitted by owners and convert approved entries to draft listings.
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {filtered.length} of {submissions.length} submissions
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          {notice}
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
              placeholder="Search owner, phone, property or location..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="REVIEWED">Reviewed</option>
            <option value="LISTED">Listed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="px-6 py-16 text-center text-sm text-gray-500">
            Loading owner submissions...
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Building2 className="mx-auto text-gray-300" size={34} />
            <p className="mt-3 font-medium text-gray-700">No submissions found</p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Owner</th>
                  <th className="px-5 py-3 font-medium">Property</th>
                  <th className="px-5 py-3 font-medium">Expected Price</th>
                  <th className="px-5 py-3 font-medium">Submitted</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{item.ownerName}</p>
                      <p className="mt-1 text-xs text-gray-500">{item.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-800">
                        {item.propertyTitle || item.propertyType.replace(/_/g, ' ')}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">{item.location}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700">
                      {formatPrice(item.expectedPrice)}
                      <p className="mt-1 text-xs text-gray-400">{item.listingPurpose}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelected(item)}
                          title="View submission"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => void deleteSubmission(item.id)}
                          title="Delete submission"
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
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Owner Submission Details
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

            <div className="space-y-6 p-5">
              <section>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Owner information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Detail icon={<User size={17} />} value={selected.ownerName} />
                  <Detail icon={<Phone size={17} />} value={selected.phone} />
                  <Detail
                    icon={<Mail size={17} />}
                    value={selected.email || 'No email provided'}
                  />
                  <Detail
                    icon={<CalendarDays size={17} />}
                    value={formatDate(selected.createdAt)}
                  />
                </div>
              </section>

              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Property information
                </h3>
                <div className="space-y-3">
                  <Detail
                    icon={<Building2 size={17} />}
                    value={selected.propertyTitle || selected.propertyType}
                  />
                  <Detail icon={<MapPin size={17} />} value={selected.location} />
                  <Detail
                    icon={<IndianRupee size={17} />}
                    value={formatPrice(selected.expectedPrice)}
                  />
                  <Detail
                    icon={<Ruler size={17} />}
                    value={
                      selected.area !== null
                        ? `${selected.area.toLocaleString('en-IN')} sq. ft.`
                        : 'Area not provided'
                    }
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <InfoBox label="Category" value={selected.category} />
                  <InfoBox label="Purpose" value={selected.listingPurpose} />
                  <InfoBox label="Property type" value={selected.propertyType} />
                  <InfoBox
                    label="Bedrooms"
                    value={
                      selected.bedrooms !== null
                        ? String(selected.bedrooms)
                        : 'Not specified'
                    }
                  />
                  <InfoBox
                    label="Ownership"
                    value={selected.ownershipStatus || 'Not specified'}
                  />
                  <InfoBox
                    label="Timeline"
                    value={selected.timeline || 'Not specified'}
                  />
                </div>
              </section>

              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Additional details
                </h3>
                <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                  {selected.details || 'No additional details provided.'}
                </div>
              </section>

              <section className="border-t border-gray-100 pt-5 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Update submission status
                  </label>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      void updateStatus(
                        selected.id,
                        e.target.value as SubmissionStatus
                      )
                    }
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="REVIEWED">Reviewed</option>
                    <option value="LISTED">Listed</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Internal review notes
                  </label>
                  <textarea
                    rows={2}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Notes from owner conversation..."
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={() => void saveNotes()}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    <Save size={14} /> Save notes
                  </button>
                </div>
              </section>

              <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
                >
                  <Phone size={15} /> Call owner
                </a>

                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Mail size={15} /> Email owner
                  </a>
                )}

                {!selected.convertedPropertyId ? (
                  <button
                    type="button"
                    disabled={converting}
                    onClick={() => void convertToDraft(selected)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#24231f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#3a3832] disabled:opacity-60"
                  >
                    <ArrowRight size={15} />
                    {converting ? 'Converting...' : 'Convert to Draft Listing'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 size={15} /> Converted to listing
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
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

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-gray-700">
        {value.replace(/_/g, ' ')}
      </p>
    </div>
  )
}
