
import {
  createContext,
  useContext,
  useState,
  type ReactNode
} from 'react'

interface Admin {
  email: string
  name: string
}

interface AdminAuthContextType {
  admin: Admin | null
  isAuthenticated: boolean
  login: (email: string, password: string) => boolean
  logout: () => void
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(
  undefined
)

const MOCK_EMAIL = 'admin@smproperties.in'
const MOCK_PASSWORD = 'Admin@123'

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(() => {
    const savedAdmin = sessionStorage.getItem('sm_admin')
    return savedAdmin ? JSON.parse(savedAdmin) : null
  })

  const login = (email: string, password: string) => {
    if (
      email.trim().toLowerCase() === MOCK_EMAIL &&
      password === MOCK_PASSWORD
    ) {
      const adminData = {
        email: MOCK_EMAIL,
        name: 'Administrator'
      }

      sessionStorage.setItem('sm_admin', JSON.stringify(adminData))
      setAdmin(adminData)
      return true
    }

    return false
  }

  const logout = () => {
    sessionStorage.removeItem('sm_admin')
    setAdmin(null)
  }

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        isAuthenticated: !!admin,
        login,
        logout
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)

  if (!context) {
    throw new Error(
      'useAdminAuth must be used inside AdminAuthProvider'
    )
  }

  return context
}
