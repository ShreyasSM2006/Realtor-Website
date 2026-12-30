import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import { apiFetch, ApiError } from '../services/api'

export interface AdminUser {
  id: string
  email: string
  name: string
}

interface AdminAuthContextType {
  admin: AdminUser | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  updateProfile: (name: string, email: string) => Promise<AdminUser>
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const isAdminRoute = pathname.startsWith('/admin')
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [checkedOnce, setCheckedOnce] = useState(false)
  const [loading, setLoading] = useState(isAdminRoute)

  const refreshSession = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch<{ success: boolean; admin: AdminUser }>('/api/auth/me')
      setAdmin(res.admin)
    } catch {
      setAdmin(null)
    } finally {
      setCheckedOnce(true)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Only verify admin cookie on /admin routes so public pages never trigger a 401
    if (isAdminRoute && !checkedOnce) {
      void refreshSession()
    }
  }, [isAdminRoute, checkedOnce, refreshSession])

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await apiFetch<{ success: boolean; admin: AdminUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      setAdmin(res.admin)
      return { ok: true }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to reach server. Please try again.'
      return { ok: false, error: message }
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // clear client state regardless
    } finally {
      setAdmin(null)
    }
  }, [])

  const updateProfile = useCallback(async (name: string, email: string) => {
    const res = await apiFetch<{ success: boolean; admin: AdminUser }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email }),
    })
    setAdmin(res.admin)
    return res.admin
  }, [])

  const updatePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    await apiFetch('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    })
  }, [])

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading: isAdminRoute ? (!checkedOnce || loading) : loading,
        login,
        logout,
        refreshSession,
        updateProfile,
        updatePassword,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  }
  return context
}
