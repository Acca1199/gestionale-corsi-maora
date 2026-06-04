import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { PageHeader, Card, Button, Input } from '../components/ui'

export default function Impostazioni() {
  const { profile, isAdmin } = useAuth()
  const [form, setForm] = useState({ nome: '', cognome: '', colore_calendario: '#3B82F6' })
  const [utenti, setUtenti] = useState([])
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (profile) setForm({ nome: profile.nome, cognome: profile.cognome, colore_calendario: profile.colore_calendario || '#3B82F6' })
    if (isAdmin) loadUtenti()
  }, [profile])

  async function loadUtenti() {
    const { data } = await supabase.from('profiles').select('*').order('nome')
    setUtenti(data || [])
  }

  async function handleSaveProfilo(e) {
    e.preventDefault()
    await supabase.from('profiles').update(form).eq('id', profile.id)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleRuoloChange(userId, ruolo) {
    await supabase.from('profiles').update({ ruolo }).eq('id', userId)
    loadUtenti()
  }

  const icalUrlMatteo = `${window.location.origin}/api/calendar/matteo.ics`
  const icalUrlCaterina = `${window.location.origin}/api/calendar/caterina.ics`

  return (
    <div style={{ padding: 32 }}>
      <PageHeader title="Impostazioni" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 600 }}>
        <Card>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text)' }}>Il Tuo Profilo</h2>
          <form onSubmit={handleSaveProfilo}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <Input label="Nome" value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} required />
              <Input label="Cognome" value={form.cognome} onChange={e => setForm(f => ({ ...f, cognome: e.target.value }))} required />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 6 }}>Colore Calendario</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="color" value={form.colore_calendario} onChange={e => setForm(f => ({ ...f, colore_calendario: e.target.value }))}
                  style={{ width: 40, height: 36, borderRadius: 6, cursor: 'pointer' }} />
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{form.colore_calendario}</span>
              </div>
            </div>
            <Button type="submit">{saved ? '✓ Salvato' : 'Salva Profilo'}</Button>
          </form>
        </Card>

        <Card>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--text)' }}>📱 Sync Calendario iPhone</h2>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>
            Impostazioni → Calendario → Account → Aggiungi account → Altro → Aggiungi CalDAV
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[{ label: 'URL Matteo', url: icalUrlMatteo }, { label: 'URL Caterina', url: icalUrlCaterina }].map(item => (
              <div key={item.label} style={{ padding: '10px 12px', background: 'var(--accent-bg)', border: '1px solid hsl(208 30% 35% / 0.35)', borderRadius: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 4 }}>{item.label}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <code style={{ fontSize: 11, color: 'var(--text)', flex: 1, wordBreak: 'break-all' }}>{item.url}</code>
                  <button onClick={() => navigator.clipboard.writeText(item.url)}
                    style={{ background: 'var(--primary-bg)', border: 'none', borderRadius: 4, padding: '3px 8px', fontSize: 11, cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    Copia
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {isAdmin && (
          <Card>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--text)' }}>Gestione Utenti</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {utenti.map(u => (
                <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg2)', borderRadius: 8 }}>
                  <div>
                    <span style={{ fontWeight: 500, fontSize: 14, color: 'var(--text)' }}>{u.nome} {u.cognome}</span>
                    <span style={{ fontSize: 12, color: 'var(--text2)', marginLeft: 8 }}>{u.id.slice(0, 8)}...</span>
                  </div>
                  <select value={u.ruolo} onChange={e => handleRuoloChange(u.id, e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    <option value="admin">Admin</option>
                    <option value="docente">Docente</option>
                  </select>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 12 }}>
              Per creare nuovi utenti: Supabase → Authentication → Users.
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
