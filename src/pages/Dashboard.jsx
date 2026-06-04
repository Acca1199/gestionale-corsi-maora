import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Card, Spinner } from '../components/ui'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'

export default function Dashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState(null)
  const [prossimiCorsi, setProssimiCorsi] = useState([])
  const [fattureDaEmettere, setFattureDaEmettere] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadDashboard() }, [])

  async function loadDashboard() {
    const [clientiRes, alunniRes, apprRes, fattureRes, sessioniRes] = await Promise.all([
      supabase.from('clienti').select('id', { count: 'exact', head: true }).eq('stato', 'attivo'),
      supabase.from('alunni').select('id', { count: 'exact', head: true }),
      supabase.from('approvazioni').select('id, stato'),
      supabase.from('fatture').select('*').eq('stato', 'da_emettere').limit(5),
      supabase.from('sessioni')
        .select('*, clienti(ragione_sociale, colore_hex), profiles(nome, cognome)')
        .gte('data', format(new Date(), 'yyyy-MM-dd'))
        .order('data', { ascending: true }).limit(6),
    ])
    const approvazioni = apprRes.data || []
    setStats({
      clienti: clientiRes.count || 0,
      alunni: alunniRes.count || 0,
      appr_attive: approvazioni.filter(a => ['approvato_da_avviare', 'in_partenza', 'in_corso'].includes(a.stato)).length,
      fatture_da_emettere: fattureRes.data?.length || 0,
    })
    setProssimiCorsi(sessioniRes.data || [])
    setFattureDaEmettere(fattureRes.data || [])
    setLoading(false)
  }

  if (loading) return <div style={{ padding: 32 }}><Spinner /></div>

  const oggi = format(new Date(), "EEEE d MMMM yyyy", { locale: it })

  const statCards = [
    { label: 'Clienti Attivi', value: stats.clienti, icon: '🏢', color: 'var(--primary)' },
    { label: 'Alunni', value: stats.alunni, icon: '👤', color: 'var(--secondary)' },
    { label: 'Corsi in Corso', value: stats.appr_attive, icon: '📋', color: 'var(--accent)' },
    { label: 'Fatture da Emettere', value: stats.fatture_da_emettere, icon: '€', color: 'var(--orange)' },
  ]

  return (
    <div style={{ padding: 32 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', margin: '0 0 4px', letterSpacing: -0.3 }}>
          Ciao, {profile?.nome || 'Matteo'} 👋
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 13, textTransform: 'capitalize' }}>{oggi}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.label} style={{
            background: 'var(--bg3)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '18px 20px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 30, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 5, fontWeight: 500 }}>{s.label}</div>
              </div>
              <span style={{ fontSize: 26, opacity: 0.6 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 14 }}>Prossime Sessioni</h2>
          {prossimiCorsi.length === 0
            ? <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nessuna sessione programmata</p>
            : prossimiCorsi.map(s => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.clienti?.colore_hex || 'var(--primary)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{s.clienti?.ragione_sociale}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>
                    {format(new Date(s.data), 'EEE d MMM', { locale: it })} · {s.fascia} · {s.profiles?.nome}
                  </div>
                </div>
              </div>
            ))
          }
        </Card>

        <Card>
          <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 14 }}>Fatture da Emettere</h2>
          {fattureDaEmettere.length === 0
            ? <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nessuna fattura in sospeso</p>
            : fattureDaEmettere.map(f => (
              <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{f.numero ? `#${f.numero}` : 'Da numerare'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>
                    {f.mese_incasso_previsto ? format(new Date(f.mese_incasso_previsto), 'MMMM yyyy', { locale: it }) : 'Data non definita'}
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--orange)', fontSize: 14 }}>€ {Number(f.importo).toFixed(2)}</div>
              </div>
            ))
          }
        </Card>
      </div>
    </div>
  )
}
