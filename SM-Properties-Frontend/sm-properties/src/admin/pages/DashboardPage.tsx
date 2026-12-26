import { useEffect, useState } from 'react'
import {
  Building2,
  MessageSquare,
  CalendarCheck,
  ClipboardList,
  ArrowUpRight,
  Clock3,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { propertyService } from '../services/propertyService'
import { enquiryService } from '../services/enquiryService'
import { siteVisitService } from '../services/siteVisitService'
import { ownerSubmissionService } from '../services/ownerSubmissionService'

export default function DashboardPage() {
  const [properties, setProperties] = useState<Awaited<ReturnType<typeof propertyService.getAll>>>([])
const [enquiries, setEnquiries] = useState<Awaited<ReturnType<typeof enquiryService.getAll>>>([])
const [visits, setVisits] = useState<Awaited<ReturnType<typeof siteVisitService.getAll>>>([])
const [submissions, setSubmissions] = useState<Awaited<ReturnType<typeof ownerSubmissionService.getAll>>>([])

useEffect(() => {
  const loadDashboard = async () => {
    try {
      const [
        propertiesData,
        enquiriesData,
        visitsData,
        submissionsData,
      ] = await Promise.all([
        propertyService.getAll(),
        enquiryService.getAll(),
        siteVisitService.getAll(),
        ownerSubmissionService.getAll(),
      ])

      setProperties(propertiesData)
      setEnquiries(enquiriesData)
      setVisits(visitsData)
      setSubmissions(submissionsData)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    }
  }

  loadDashboard()
}, [])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const newEnquiries = enquiries.filter(
    (item) => item.status === 'NEW'
  ).length

  const pendingVisits = visits.filter(
    (item) =>
      item.status === 'REQUESTED' ||
      item.status === 'SCHEDULED'
  ).length

  const pendingSubmissions = submissions.filter(
    (item) => item.status === 'PENDING'
  ).length

  const stats = [
    {
      title: 'Total Properties',
      value: properties.length,
      subtitle: 'Properties in inventory',
      icon: Building2,
      link: '/admin/properties',
    },
    {
      title: 'New Enquiries',
      value: newEnquiries,
      subtitle: 'Awaiting response',
      icon: MessageSquare,
      link: '/admin/enquiries',
    },
    {
      title: 'Site Visit Requests',
      value: pendingVisits,
      subtitle: 'Pending confirmation',
      icon: CalendarCheck,
      link: '/admin/site-visits',
    },
    {
      title: 'Owner Submissions',
      value: pendingSubmissions,
      subtitle: 'Awaiting review',
      icon: ClipboardList,
      link: '/admin/owner-submissions',
    },
  ]

  const recentActivity = [
    ...enquiries.map((item) => ({
      id: `enquiry-${item.id}`,
      name: item.name,
      type: 'Property Enquiry',
      property: item.propertyTitle || 'General Enquiry',
      status: item.status,
      date: new Date(item.createdAt).getTime(),
    })),

    ...visits.map((item) => ({
      id: `visit-${item.id}`,
      name: item.customerName,
      type: 'Site Visit Request',
      property: item.propertyTitle || 'Property Visit',
      status: item.status,
      date: new Date(item.createdAt).getTime(),
    })),

    ...submissions.map((item) => ({
      id: `submission-${item.id}`,
      name: item.ownerName,
      type: 'Owner Submission',
      property: item.propertyTitle || item.propertyType,
      status: item.status,
      date: new Date(item.createdAt).getTime(),
    })),
  ]
    .sort((a, b) => b.date - a.date)
    .slice(0, 5)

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

  return (
    <div className="space-y-8">

      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Welcome back. Here's what's happening with your business.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => {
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

              <p className="text-sm text-gray-500 mt-5">
                {stat.title}
              </p>

              <h2 className="text-3xl font-semibold text-gray-900 mt-1">
                {String(stat.value).padStart(2, '0')}
              </h2>

              <p className="text-xs text-gray-400 mt-2">
                {stat.subtitle}
              </p>
            </Link>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900">
              Recent Activity
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Latest customer and owner interactions
            </p>
          </div>

          <Clock3 size={20} className="text-gray-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[650px]">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Name</th>
                <th className="px-5 py-4 font-medium">Activity</th>
                <th className="px-5 py-4 font-medium">Property</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {recentActivity.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-gray-400"
                  >
                    No recent activity yet.
                  </td>
                </tr>
              ) : (
                recentActivity.map((activity) => (
                  <tr
                    key={activity.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-sm font-medium text-gray-800">
                      {activity.name}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {activity.type}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {activity.property}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`text-xs px-3 py-1 rounded-full ${getStatusStyle(activity.status)}`}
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
