import { useEffect, useState } from 'react'
import {
  Building2,
  MessageSquare,
  CalendarCheck,
  ClipboardList,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  Archive,
  FileEdit,
  AlertCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { dashboardService, type DashboardData } from '../services/dashboardService'

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadDashboard = async () => {
      setLoading(true)
      setError('')
      try {
        const overview = await dashboardService.getOverview()
        if (active) setData(overview)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load dashboard data.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadDashboard()
    return () => {
      active = false
    }
  }, [])

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'NEW':
      case 'REQUESTED':
      case 'PENDING':
        return 'bg-[#eaf0eb] text-[#29483a]'
      case 'CONTACTED':
      case 'SCHEDULED':
      case 'REVIEWED':
        return 'bg-amber-50 text-amber-700'
      case 'COMPLETED':
      case 'CLOSED':
      case 'LISTED':
        return 'bg-blue-50 text-blue-700'
      case 'CANCELLED':
      case 'REJECTED':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  const formatStatus = (status: string) =>
    status.charAt(0) + status.slice(1).toLowerCase()

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-gray-500">
        Loading live dashboard metrics from database...
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex items-center gap-3 text-red-700">
        <AlertCircle size={20} />
        <span className="text-sm">{error || 'Dashboard data unavailable.'}</span>
      </div>
    )
  }

  const { stats, recentActivity, storageMode } = data

  const primaryCards = [
    {
      title: 'Total Properties',
      value: stats.totalProperties,
      subtitle: `${stats.publishedProperties} published · ${stats.draftProperties} draft`,
      icon: Building2,
      link: '/admin/properties',
    },
    {
      title: 'Enquiries',
      value: stats.totalInquiries,
      subtitle: `${stats.newInquiries} new awaiting response`,
      icon: MessageSquare,
      link: '/admin/enquiries',
    },
    {
      title: 'Site Visit Requests',
      value: stats.totalVisits,
      subtitle: `${stats.pendingVisits} pending / scheduled`,
      icon: CalendarCheck,
      link: '/admin/site-visits',
    },
    {
      title: 'Owner Submissions',
      value: stats.totalSubmissions,
      subtitle: `${stats.pendingSubmissions} awaiting review`,
      icon: ClipboardList,
      link: '/admin/owner-submissions',
    },
  ]

  const breakdown = [
    { label: 'Published', value: stats.publishedProperties, icon: CheckCircle2 },
    { label: 'Drafts', value: stats.draftProperties, icon: FileEdit },
    { label: 'Archived', value: stats.archivedProperties, icon: Archive },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Live overview backed by Neon PostgreSQL.
          </p>
        </div>
        <span className="text-xs px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-600 self-start sm:self-auto">
          Media storage: <strong>{storageMode}</strong>
        </span>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {primaryCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              to={stat.link}
              key={stat.title}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition"
            >
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 bg-[#eaf0eb] text-[#29483a] rounded-lg flex items-center justify-center">
                  <Icon size={21} />
                </div>
                <ArrowUpRight size={18} className="text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 mt-5">{stat.title}</p>
              <h2 className="text-3xl font-semibold text-gray-900 mt-1">
                {String(stat.value).padStart(2, '0')}
              </h2>
              <p className="text-xs text-gray-500 mt-2">{stat.subtitle}</p>
            </Link>
          )
        })}
      </div>

      {/* Inventory status breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {breakdown.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Icon size={18} className="text-[#29483a]" />
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </div>
              <strong className="text-lg font-semibold text-gray-900">
                {item.value}
              </strong>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900">Recent Activity</h2>
            <p className="text-xs text-gray-500 mt-1">
              Latest customer enquiries, visit requests, and owner submissions
            </p>
          </div>
          <Clock3 size={20} className="text-gray-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[680px]">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Name</th>
                <th className="px-5 py-4 font-medium">Activity</th>
                <th className="px-5 py-4 font-medium">Property</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentActivity.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-gray-400"
                  >
                    No recent activity yet.
                  </td>
                </tr>
              ) : (
                recentActivity.map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm font-medium text-gray-800">
                      <Link to={activity.href} className="hover:underline">
                        {activity.name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">{activity.type}</td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {activity.property}
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500">
                      {formatTime(activity.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-xs px-3 py-1 rounded-full ${getStatusStyle(
                          activity.status
                        )}`}
                      >
                        {formatStatus(activity.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
