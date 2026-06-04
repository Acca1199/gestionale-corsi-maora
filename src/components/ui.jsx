export const D = {
  bg:     'var(--bg)',
  bg2:    'var(--bg2)',
  bg3:    'var(--bg3)',
  bg4:    'var(--bg4)',
  border: 'var(--border)',
  border2:'var(--border2)',
  text:   'var(--text)',
  text2:  'var(--text2)',
  text3:  'var(--text3)',
  primary:'var(--primary)',
  primaryBg: 'var(--primary-bg)',
  secondary: 'var(--secondary)',
  secondaryBg: 'var(--secondary-bg)',
  accent: 'var(--accent)',
  accentBg: 'var(--accent-bg)',
  radius: 'var(--radius)',
  radiusSm: 'var(--radius-sm)',
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: D.text, margin: 0, letterSpacing: -0.3 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 13, color: D.text2, marginTop: 4 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: D.bg3,
      border: `1px solid ${D.border}`,
      borderRadius: D.radius,
      padding: 20,
      ...style
    }}>
      {children}
    </div>
  )
}

export function Button({ children, onClick, variant = 'primary', size = 'md', disabled = false, style = {}, type = 'button' }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: D.radiusSm,
    fontWeight: 600, fontFamily: 'Outfit',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none',
    transition: 'all 0.15s',
    opacity: disabled ? 0.45 : 1,
    fontSize: size === 'sm' ? 12 : 13,
    padding: size === 'sm' ? '5px 12px' : '8px 18px',
    letterSpacing: 0.1,
  }
  const variants = {
    primary: { background: 'var(--primary)', color: '#fff' },
    secondary: { background: 'var(--secondary-bg)', color: 'var(--secondary)', border: '1px solid hsl(32 26% 58% / 0.3)' },
    ghost: { background: 'transparent', color: D.text2, border: `1px solid ${D.border2}` },
    danger: { background: 'var(--red-bg)', color: 'var(--red)', border: '1px solid hsl(0 70% 55% / 0.3)' },
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  )
}

export function Input({ label, value, onChange, type = 'text', placeholder, required, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && (
        <label style={{ fontSize: 11, fontWeight: 600, color: D.text2, textTransform: 'uppercase', letterSpacing: 0.8 }}>
          {label}{required && <span style={{ color: 'var(--primary)', marginLeft: 2 }}>*</span>}
        </label>
      )}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
        style={{ padding: '9px 12px', fontSize: 13, width: '100%', ...style }} />
    </div>
  )
}

export function Select({ label, value, onChange, children, required, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && (
        <label style={{ fontSize: 11, fontWeight: 600, color: D.text2, textTransform: 'uppercase', letterSpacing: 0.8 }}>
          {label}{required && <span style={{ color: 'var(--primary)', marginLeft: 2 }}>*</span>}
        </label>
      )}
      <select value={value} onChange={onChange} required={required}
        style={{ padding: '9px 12px', fontSize: 13, width: '100%', ...style }}>
        {children}
      </select>
    </div>
  )
}

export function Textarea({ label, value, onChange, rows = 3, placeholder, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && (
        <label style={{ fontSize: 11, fontWeight: 600, color: D.text2, textTransform: 'uppercase', letterSpacing: 0.8 }}>
          {label}
        </label>
      )}
      <textarea value={value} onChange={onChange} rows={rows} placeholder={placeholder}
        style={{ padding: '9px 12px', fontSize: 13, resize: 'vertical', fontFamily: 'Outfit', ...style }} />
    </div>
  )
}

export function Modal({ open, onClose, title, children, width = 540 }) {
  if (!open) return null
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0,
      background: 'hsl(157 29% 4% / 0.75)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: D.bg3,
        border: `1px solid ${D.border2}`,
        borderRadius: D.radius,
        width, maxWidth: '92vw', maxHeight: '90vh', overflow: 'auto',
        boxShadow: 'var(--shadow)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '15px 22px',
          borderBottom: `1px solid ${D.border}`,
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: D.text, letterSpacing: -0.2 }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', fontSize: 20,
            cursor: 'pointer', color: D.text3, lineHeight: 1,
          }}>×</button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  )
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 60 }}>
      <div style={{
        width: 32, height: 32,
        border: `3px solid var(--border2)`,
        borderTopColor: 'var(--primary)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

export const STATO_COLORS = {
  disponibile:        'var(--text3)',
  approvato_da_avviare: 'var(--yellow)',
  in_corso:           'var(--accent)',
  finito:             'var(--green)',
  da_fatturare:       'var(--orange)',
  fatturato:          'var(--secondary)',
  pagato:             'var(--green)',
  no_docente:         'var(--text3)',
  in_partenza:        'hsl(185, 50%, 45%)',
  da_emettere:        'var(--orange)',
  emessa:             'hsl(208, 60%, 55%)',
  pagata:             'var(--green)',
}

export const STATO_LABELS = {
  disponibile: 'Disponibile', approvato_da_avviare: 'Approvato',
  in_corso: 'In Corso', finito: 'Finito', da_fatturare: 'Da Fatturare',
  fatturato: 'Fatturato', pagato: 'Pagato', no_docente: 'No Docente',
  in_partenza: 'In Partenza', da_emettere: 'Da Emettere',
  emessa: 'Emessa', pagata: 'Pagata',
}
