import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  MessageSquare,
  CalendarCheck,
  ClipboardList,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink
} from 'lucide-react'
import { useState } from 'react'
import { useAdminAuth } from './AdminAuthContext'

const navigation = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Properties', path: '/admin/properties', icon: Building2 },
  { name: 'Enquiries', path: '/admin/enquiries', icon: MessageSquare },
  { name: 'Site Visits', path: '/admin/site-visits', icon: CalendarCheck },
  { name: 'Owner Submissions', path: '/admin/owner-submissions', icon: ClipboardList },
  { name: 'Settings', path: '/admin/settings', icon: Settings }
]

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  const initial = (admin?.name?.trim()?.[0] || 'A').toUpperCase()

  const sidebar = (
    <div className="h-full flex flex-col bg-[#172b24] text-white">
      <div className="px-6 py-6 border-b border-white/10">
        <h1 className="text-xl font-semibold">SM Properties</h1>
        <p className="text-xs text-gray-400 mt-1">Admin Dashboard</p>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        <p className="text-xs uppercase tracking-wider text-gray-400 px-3 mb-3">
          Management
        </p>

        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin/dashboard'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-white text-[#172b24] font-semibold'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-1">
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg"
        >
          <ExternalLink size={17} />
          View Website
        </Link>
        <button
          onClick={() => void handleLogout()}
          className="flex items-center gap-3 w-full px-3 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg"
        >
          <LogOut size={19} />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f5f6f4] flex">
      <aside className="hidden lg:block w-64 fixed inset-y-0 left-0 z-30">
        {sidebar}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 h-full">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-5 z-10 text-white"
              aria-label="Close sidebar"
            >
              <X size={22} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 lg:ml-64 min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden text-gray-600"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <span className="font-medium text-gray-700">Administration</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-800">{admin?.name}</p>
              <p className="text-xs text-gray-500">{admin?.email}</p>
            </div>

            <div className="w-9 h-9 rounded-full bg-[#dce8df] text-[#172b24] flex items-center justify-center font-semibold">
              {initial}
            </div>
          </div>
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
