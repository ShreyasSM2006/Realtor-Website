import { Route, Routes, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'

import { StoreProvider } from './context'
import {
  CompareTray,
  Footer,
  Header,
  ScrollTop,
  ToastContainer,
  WhatsAppButton
} from './components/UI'

// Public pages
import HomePage from './pages/HomePage'
import PropertiesPage from './pages/PropertiesPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import ServicesPage from './pages/ServicesPage'
import ServiceDetailPage from './pages/ServiceDetailPage'
import AboutPage from './pages/AboutPage'
import ListPropertyPage from './pages/ListPropertyPage'
import ContactPage from './pages/ContactPage'
import WishlistPage from './pages/WishlistPage'
import ComparePage from './pages/ComparePage'
import NotFoundPage from './pages/NotFoundPage'

// Admin dashboard
import { AdminAuthProvider } from './admin/AdminAuthContext'
import ProtectedAdminRoute from './admin/ProtectedAdminRoute'
import AdminLayout from './admin/AdminLayout'
import AdminLoginPage from './admin/pages/AdminLoginPage'
import DashboardPage from './admin/pages/DashboardPage'
import PropertiesPageAdmin from './admin/pages/PropertiesPageAdmin'
import EnquiriesPageAdmin from './admin/pages/EnquiriesPageAdmin'
import SiteVisitsPageAdmin from './admin/pages/SiteVisitsPageAdmin'
import OwnerSubmissionsPageAdmin from './admin/pages/OwnerSubmissionsPageAdmin'
import SettingsPage from './admin/pages/SettingsPage'

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.92 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0.92 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

function AppContent() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <div className="app-shell">
      <ScrollTop />
      {!isAdminRoute && <Header />}

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public Website */}
          <Route path="/" element={<PageShell><HomePage /></PageShell>} />
          <Route path="/properties" element={<PageShell><PropertiesPage /></PageShell>} />
          <Route path="/properties/:slug" element={<PageShell><PropertyDetailPage /></PageShell>} />
          <Route path="/services" element={<PageShell><ServicesPage /></PageShell>} />
          <Route path="/services/:slug" element={<PageShell><ServiceDetailPage /></PageShell>} />
          <Route path="/about" element={<PageShell><AboutPage /></PageShell>} />
          <Route path="/list-your-property" element={<PageShell><ListPropertyPage /></PageShell>} />
          <Route path="/contact" element={<PageShell><ContactPage /></PageShell>} />
          <Route path="/wishlist" element={<PageShell><WishlistPage /></PageShell>} />
          <Route path="/compare" element={<PageShell><ComparePage /></PageShell>} />

          {/* Admin Login */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Admin Routes */}
          <Route element={<ProtectedAdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="properties" element={<PropertiesPageAdmin />} />
              <Route path="enquiries" element={<EnquiriesPageAdmin />} />
              <Route path="site-visits" element={<SiteVisitsPageAdmin />} />
              <Route path="owner-submissions" element={<OwnerSubmissionsPageAdmin />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* 404 */}
          <Route path="*" element={<PageShell><NotFoundPage /></PageShell>} />
        </Routes>
      </AnimatePresence>

      {!isAdminRoute && (
        <>
          <Footer />
          <CompareTray />
          <WhatsAppButton />
          <ToastContainer />
        </>
      )}
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <AdminAuthProvider>
          <AppContent />
        </AdminAuthProvider>
      </StoreProvider>
    </MotionConfig>
  )
}
