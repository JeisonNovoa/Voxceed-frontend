import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import BadgesPage from './pages/Badges'
import CertificatesPage from './pages/Certificates'
import Conversation from './pages/Conversation'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import FreeRoleplaySetup from './pages/FreeRoleplaySetup'
import GoogleCallback from './pages/GoogleCallback'
import History from './pages/History'
import Landing from './pages/Landing'
import Leaderboard from './pages/Leaderboard'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Practice from './pages/Practice'
import Profile from './pages/Profile'
import ProgressPage from './pages/Progress'
import Register from './pages/Register'
import ResetPassword from './pages/ResetPassword'
import Results from './pages/Results'
import ScenarioBriefing from './pages/ScenarioBriefing'
import VocabularyReview from './pages/VocabularyReview'
import { authService } from './services/authService'
import { useAuthStore } from './store/authStore'
import { FullPageSpinner } from './components/ui'

/**
 * Hidrata el usuario en el store cuando hay token guardado pero el objeto
 * `user` aún no está cargado (caso típico: recarga de página). Mientras la
 * petición está en vuelo, no decidimos nada en las rutas privadas para evitar
 * redirecciones falsas.
 */
function useHydrateUser(): { hydrated: boolean } {
  const { user, token, setAuth, logout } = useAuthStore()
  const [hydrated, setHydrated] = useState<boolean>(!token || !!user)

  useEffect(() => {
    if (!token || user) {
      setHydrated(true)
      return
    }
    authService
      .getMe()
      .then((u) => setAuth(u, token))
      .catch(() => logout())
      .finally(() => setHydrated(true))
  }, [token, user, setAuth, logout])

  return { hydrated }
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  // Esperamos a tener el user cargado antes de decidir
  if (!user) return null
  if (!user.onboarding_completed) return <Navigate to="/onboarding" replace />
  return <>{children}</>
}

// Permite acceder a onboarding aunque no esté completo (sin loop)
function OnboardingRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const { hydrated } = useHydrateUser()

  // Mientras se carga el user desde el backend, mostramos un splash sencillo
  if (!hydrated) {
    return <FullPageSpinner />
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/google/callback" element={<GoogleCallback />} />

        {/* Onboarding (no requiere onboarding_completed) */}
        <Route path="/onboarding" element={<OnboardingRoute><Onboarding /></OnboardingRoute>} />

        {/* Privadas (requieren onboarding completo) */}
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/practice" element={<PrivateRoute><Practice /></PrivateRoute>} />
        <Route path="/scenarios/:scenarioId" element={<PrivateRoute><ScenarioBriefing /></PrivateRoute>} />
        <Route path="/free-roleplay" element={<PrivateRoute><FreeRoleplaySetup /></PrivateRoute>} />
        <Route path="/conversation/:scenarioId" element={<OnboardingRoute><Conversation /></OnboardingRoute>} />
        <Route path="/results/:conversationId" element={<PrivateRoute><Results /></PrivateRoute>} />
        <Route path="/progress" element={<PrivateRoute><ProgressPage /></PrivateRoute>} />
        <Route path="/badges" element={<PrivateRoute><BadgesPage /></PrivateRoute>} />
        <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
        <Route path="/certificates" element={<PrivateRoute><CertificatesPage /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/vocabulary/review" element={<PrivateRoute><VocabularyReview /></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />

        {/* Raíz: landing pública si no hay sesión, dashboard si la hay
            (la landing tiene su propio guard interno que redirige a /dashboard
            si ya está autenticado). */}
        <Route path="/" element={<Landing />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
