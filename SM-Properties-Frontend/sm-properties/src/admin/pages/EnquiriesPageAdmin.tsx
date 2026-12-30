import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Mail,
  Phone,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  X,
  User,
  Building2,
  CalendarDays,
  Save,
} from 'lucide-react'
import {
  enquiryService,
  type AdminEnquiry,
  type EnquiryStatus,
} from '../services/enquiryService'

const statusStyles: Record<EnquiryStatus, string> = {
  NEW: 'bg-blue-50 text-blue-700',
  CONTACTED: 'bg-amber-50 text-amber-700',
  CLOSED: 'bg-gray-100 text-gray-600',
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function EnquiriesPageAdmin() {
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selected, setSelected] = useState<AdminEnquiry | null>(null)
  const [notesDraft, setNotesDraft] = useState('')
  const [savingNotes, setSavingNotes] = useState(false)

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      setEnquiries(await enquiryService.getAll())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load enquiries.')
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
    return enquiries.filter((enquiry) => {
      const matchesSearch =
        !query ||
        enquiry.name.toLowerCase().includes(query) ||
        enquiry.email.toLowerCase().includes(query) ||
        enquiry.phone.toLowerCase().includes(query) ||
        enquiry.propertyTitle.toLowerCase().includes(query) ||
        enquiry.propertyReference.toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'ALL' || enquiry.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [enquiries, search, statusFilter])

  const stats = [
    {
      label: 'Total Enquiries',
      value: enquiries.length,
      icon: MessageSquare,
      color: 'bg-gray-100 text-gray-700',
    },
    {
      label: 'New',
      value: enquiries.filter((e) => e.status === 'NEW').length,
      icon: Clock,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Contacted',
      value: enquiries.filter((e) => e.status === 'CONTACTED').length,
      icon: CheckCircle2,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Closed',
      value: enquiries.filter((e) => e.status === 'CLOSED').length,
      icon: XCircle,
      color: 'bg-gray-100 text-gray-600',
    },
  ]

  async function changeStatus(id: string, status: EnquiryStatus) {
    try {
      const updated = await enquiryService.update(id, { status })
      setEnquiries((list) => list.map((e) => (e.id === id ? updated : e)))
      setSelected((cur) => (cur?.id === id ? updated : cur))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.')
    }
  }

  async function saveNotes() {
    if (!selected) return
    setSavingNotes(true)
    try {
      const updated = await enquiryService.update(selected.id, {
        internalNotes: notesDraft,
      })
      setEnquiries((list) => list.map((e) => (e.id === selected.id ? updated : e)))
      setSelected(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save notes.')
    } finally {
      setSavingNotes(false)
    }
  }

  async function deleteEnquiry(id: string) {
    if (!window.confirm('Delete this enquiry permanently?')) return
    try {
      await enquiryService.delete(id)
      setEnquiries((list) => list.filter((e) => e.id !== id))
      setSelected(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete enquiry.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Enquiries</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage enquiries received from potential customers.
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {filtered.length} of {enquiries.length} enquiries
        </div>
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
              placeholder="Search name, email, phone or property..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          >
            <option value="ALL">All statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        {loading ? (
          <div className="px-6 py-16 text-center text-sm text-gray-500">
            Loading enquiries...
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <MessageSquare className="mx-auto text-gray-300" size={34} />
            <p className="mt-3 font-medium text-gray-700">No enquiries found</p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Property / Topic</th>
                  <th className="px-5 py-3 font-medium">Received</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((enquiry) => (
                  <tr key={enquiry.id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{enquiry.name}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {enquiry.email || enquiry.phone}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-800">{enquiry.propertyTitle}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {enquiry.propertyReference} · {enquiry.source}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(enquiry.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[enquiry.status]}`}
                      >
                        {enquiry.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelected(enquiry)}
                          title="View enquiry"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => void deleteEnquiry(enquiry.id)}
                          title="Delete enquiry"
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
                <h2 className="text-lg font-semibold text-gray-900">Enquiry Details</h2>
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
                  <Detail icon={<User size={17} />} value={selected.name} />
                  <Detail
                    icon={<Mail size={17} />}
                    value={selected.email || 'No email provided'}
                  />
                  <Detail icon={<Phone size={17} />} value={selected.phone} />
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Property / Interest
                </p>
                <Detail
                  icon={<Building2 size={17} />}
                  value={`${selected.propertyTitle} (${selected.propertyReference})`}
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Message
                </p>
                <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                  {selected.message || 'No message provided.'}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Received
                </p>
                <Detail
                  icon={<CalendarDays size={17} />}
                  value={formatDate(selected.createdAt)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Update enquiry status
                </label>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    void changeStatus(selected.id, e.target.value as EnquiryStatus)
                  }
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
                >
                  <option value="NEW">New</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Internal notes
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add follow-up notes for this lead..."
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
                />
                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={() => void saveNotes()}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                >
                  <Save size={14} /> {savingNotes ? 'Saving...' : 'Save notes'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
                >
                  <Phone size={15} /> Call customer
                </a>
                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Mail size={15} /> Send email
                  </a>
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
