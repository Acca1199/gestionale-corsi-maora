import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Clienti from './pages/Clienti'
import Calendario from './pages/Calendario'
import CorsiFSE from './pages/CorsiFSE'
import Approvazioni from './pages/Approvazioni'
import Fatture from './pages/Fatture'
import Fondi from './pages/Fondi'
import Statistiche from './pages/Statistiche'
import Impostazioni from './pages/Impostazioni'
import { Spinner } from './components/ui'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg)' }}><Spinner /></div>
  if (!user) return <Navigate to="/login" replace />
  return <Layout>{children}</Layout>
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg)' }}><Spinner /></div>

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/clienti" element={<ProtectedRoute><Clienti /></ProtectedRoute>} />
      <Route path="/calendario" element={<ProtectedRoute><Calendario /></ProtectedRoute>} />
      <Route path="/corsi-fse" element={<ProtectedRoute><CorsiFSE /></ProtectedRoute>} />
      <Route path="/approvazioni" element={<ProtectedRoute><Approvazioni /></ProtectedRoute>} />
      <Route path="/fatture" element={<ProtectedRoute><Fatture /></ProtectedRoute>} />
      <Route path="/fondi" element={<ProtectedRoute><Fondi /></ProtectedRoute>} />
      <Route path="/statistiche" element={<ProtectedRoute><Statistiche /></ProtectedRoute>} />
      <Route path="/impostazioni" element={<ProtectedRoute><Impostazioni /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
