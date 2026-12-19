import { useLayoutEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import { PrivacyPage, TermsPage } from './pages/landing/LegalPage'
import PatientDashboard from './pages/PatientDashboard'
import DoctorPanel from './pages/DoctorPanel'
import ReceptionistDesk from './pages/ReceptionistDesk'
import AdminPanel from './pages/AdminPanel'
import TvDisplayPage from './pages/TvDisplayPage'

import PatientLoginPage from './pages/auth/PatientLoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import StaffLoginPage from './pages/auth/StaffLoginPage'
import MedicalCenterSignupPage from './pages/auth/MedicalCenterSignupPage'
import AdminLoginPage from './pages/auth/AdminLoginPage'

import { DevNavbar } from './components/DevNavbar'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { GlobalMaintenanceGate } from './components/GlobalMaintenanceGate'

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppFrame />
      </Router>
    </AuthProvider>
  )
}

function AppFrame() {
  const location = useLocation()
  const isLandingPage = ['/', '/privacy', '/terms'].includes(location.pathname.replace(/(.)\/$/, '$1'))
  const isTvDisplay = location.pathname === '/tv-display' || location.pathname === '/pair'

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname, location.search])

  return (
    <div style={{ paddingTop: (isLandingPage || isTvDisplay) ? 0 : 46 }}>
      {!isLandingPage && !isTvDisplay && <DevNavbar />}
      <GlobalMaintenanceGate>
        <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Patient Auth Portals */}
              <Route path="/login" element={<PatientLoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Healthcare Staff Auth Portals */}
              <Route path="/staff/login" element={<StaffLoginPage />} />
              <Route path="/staff/login/doctor" element={<StaffLoginPage />} />
              <Route path="/staff/login/receptionist" element={<StaffLoginPage />} />
              <Route path="/staff/register/medical-center" element={<MedicalCenterSignupPage />} />

              {/* Legacy staff login redirects */}
              <Route path="/login/doctor" element={<Navigate to="/staff/login" replace />} />
              <Route path="/login/receptionist" element={<Navigate to="/staff/login" replace />} />
              <Route path="/login/admin" element={<Navigate to="/admin/login" replace />} />

              {/* Isolated System Admin Portal */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Consoles */}
              <Route
                path="/patient/*"
                element={
                  <ProtectedRoute allowedRoles={['patient', 'admin']} loginPath="/login">
                    <PatientDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/*"
                element={
                  <ProtectedRoute allowedRoles={['doctor', 'admin']} loginPath="/staff/login">
                    <DoctorPanel />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/receptionist/*"
                element={
                  <ProtectedRoute allowedRoles={['receptionist', 'admin']} loginPath="/staff/login">
                    <ReceptionistDesk />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute allowedRoles={['admin']} loginPath="/admin/login">
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />

              {/* Waiting-room board TV display & Screen Pairing */}
              <Route path="/tv-display" element={<TvDisplayPage />} />
              <Route path="/pair" element={<TvDisplayPage defaultPairMode={true} />} />
        </Routes>
      </GlobalMaintenanceGate>
    </div>
  )
}
