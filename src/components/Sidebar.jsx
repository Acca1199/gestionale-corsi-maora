import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⊞' },
  { to: '/clienti', label: 'Clienti', icon: '🏢' },
  { to: '/calendario', label: 'Calendario', icon: '📅' },
  { to: '/corsi-fse', label: 'Corsi FSE', icon: '📋' },
  { to: '/approvazioni', label: 'Approvazioni', icon: '✓' },
  { to: '/fatture', label: 'Fatture', icon: '€' },
  { to: '/fondi', label: 'Fondi', icon: '💼' },
  { to: '/statistiche', label: 'Statistiche', icon: '📊' },
  { to: '/impostazioni', label: 'Impostazioni', icon: '⚙' },
]

export default function Sidebar() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <aside style={{
      width: 224,
      minHeight: '100vh',
      background: 'hsl(157, 29%, 10%)',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid hsl(0 0% 70% / 0.12)',
      flexShrink: 0,
    }}>
      <div style={{ padding: '22px 18px 16px' }}>
        <div style={{ fontWeight: 800, fontSize: 20, color: 'var(--text)', letterSpacing: -0.5, fontFamily: 'Outfit' }}>
          Maora
        </div>
        <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase' }}>
          Gestionale Corsi
        </div>
      </div>

      <nav style={{ flex: 1, padding: '4px 10px' }}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 12px',
              marginBottom: 2,
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--primary)' : 'var(--text2)',
              background: isActive ? 'var(--primary-bg)' : 'transparent',
              transition: 'all 0.12s',
            })}
          >
            <span style={{ fontSize: 15, width: 20, textAlign: 'center', opacity: 0.85 }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
        {profile && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
              {profile.nome} {profile.cognome}
            </div>
            <div style={{
              fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1,
              color: profile.ruolo === 'admin' ? 'var(--primary)' : 'var(--text3)',
              marginTop: 2,
            }}>
              {profile.ruolo}
            </div>
          </div>
        )}
        <button onClick={handleSignOut} style={{
          width: '100%', padding: '7px 12px',
          background: 'transparent',
          border: '1px solid var(--border2)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text2)',
          fontSize: 13, fontWeight: 500,
          cursor: 'pointer',
          fontFamily: 'Outfit',
          transition: 'all 0.12s',
        }}>
          Esci
        </button>
      </div>
    </aside>
  )
}
