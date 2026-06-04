import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { PageHeader, Card, Spinner } from '../components/ui'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'

export default function Statistiche() {
  const [loading, setLoading] = useState(true)
  const [statsClienti, setStatsClienti] = useState([])
  const [statsDocenti, setStatsDocenti] = useState([])
  const [incassiMensili, setIncassiMensili] = useState([])

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [sessioniRes, fattureRes, apprRes] = await Promise.all([
      supabase.from('sessioni').select('*, clienti(ragione_sociale, colore_hex), profiles(nome, cognome)'),
      supabase.from('fatture').select('*, clienti(ragione_sociale)'),
      supabase.from('approvazioni').select('*, clienti(ragione_sociale, colore_hex)'),
    ])

    const sessioni = sessioniRes.data || []
    const fatture = fattureRes.data || []
    const approvazioni = apprRes.data || []

    const clientiMap = {}
    approvazioni.forEach(a => {
      const key = a.cliente_id
      if (!clientiMap[key]) clientiMap[key] = { nome: a.clienti?.ragione_sociale, colore: a.clienti?.colore_hex, ore: 0, completati: 0, in_corso: 0, fatturato: 0 }
      clientiMap[key].ore += a.ore || 0
      if (a.stato === 'finito') clientiMap[key].completati++
      else if (['in_corso', 'in_partenza'].includes(a.stato)) clientiMap[key].in_corso++
    })
    fatture.forEach(f => {
      if (f.cliente_id && f.stato === 'pagata' && clientiMap[f.cliente_id])
        clientiMap[f.cliente_id].fatturato += Number(f.importo)
    })
    setStatsClienti(Object.values(clientiMap).sort((a, b) => b.ore - a.ore))

    const docentiMap = {}
    sessioni.forEach(s => {
      const key = s.docente_id
      if (!docentiMap[key]) docentiMap[key] = { nome: s.profiles ? `${s.profiles.nome} ${s.profiles.cognome}` : 'N/D', sessioni: 0, oreStimate: 0 }
      docentiMap[key].sessioni++
      docentiMap[key].oreStimate += 4
    })
    setStatsDocenti(Object.values(docentiMap).sort((a, b) => b.sessioni - a.sessioni))

    const mesiMap = {}
    fatture.forEach(f => {
      if (!f.mese_incasso_previsto) return
      const mese = f.mese_incasso_previsto.slice(0, 7)
      if (!mesiMap[mese]) mesiMap[mese] = { previsto: 0, effettivo: 0 }
      mesiMap[mese].previsto += Number(f.importo)
      if (f.stato === 'pagata') mesiMap[mese].effettivo += Number(f.importo)
    })
    setIncassiMensili(Object.entries(mesiMap).sort((a, b) => a[0].localeCompare(b[0])).slice(-12).map(([mese, v]) => ({
      mese, label: format(new Date(mese + '-01'), 'MMM yy', { locale: it }), ...v
    })))

    setLoading(false)
  }

  if (loading) return <div style={{ padding: 32 }}><Spinner /></div>

  const maxIncasso = Math.max(...incassiMensili.map(m => m.previsto), 1)

  return (
    <div style={{ padding: 32 }}>
      <PageHeader title="Statistiche" subtitle="Overview dell'attività formativa" />

      <Card style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: 'var(--text)' }}>Incassi Mensili</h2>
        {incassiMensili.length === 0
          ? <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nessun dato disponibile</p>
          : (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 160 }}>
              {incassiMensili.map(m => (
                <div key={m.mese} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 120 }}>
                    <div style={{ width: 16, background: 'var(--primary-bg)', height: Math.max(4, (m.previsto / maxIncasso) * 120), borderRadius: '3px 3px 0 0', border: '1px solid var(--primary)' }} />
                    <div style={{ width: 16, background: 'var(--primary)', height: Math.max(0, (m.effettivo / maxIncasso) * 120), borderRadius: '3px 3px 0 0' }} />
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text2)', textAlign: 'center' }}>{m.label}</div>
                </div>
              ))}
            </div>
          )
        }
        <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 12, height: 12, background: 'var(--primary-bg)', border: '1px solid var(--primary)', borderRadius: 2 }} />
            <span style={{ color: 'var(--text2)' }}>Previsto</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 12, height: 12, background: 'var(--primary)', borderRadius: 2 }} />
            <span style={{ color: 'var(--text2)' }}>Effettivo</span>
          </div>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <Card>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--text)' }}>Per Cliente</h2>
          {statsClienti.length === 0 ? <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nessun dato</p>
            : statsClienti.slice(0, 8).map(c => (
              <div key={c.nome} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.colore || 'var(--primary)' }} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{c.nome}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text2)', textAlign: 'right' }}>
                  <div>{c.ore}h · ✓{c.completati} · ↗{c.in_corso}</div>
                  <div style={{ color: 'var(--green)', fontWeight: 600 }}>€ {c.fatturato.toFixed(0)}</div>
                </div>
              </div>
            ))
          }
        </Card>

        <Card>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--text)' }}>Per Docente</h2>
          {statsDocenti.length === 0 ? <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nessun dato</p>
            : statsDocenti.map(d => (
              <div key={d.nome} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{d.nome}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{d.sessioni} sessioni · ~{d.oreStimate}h</div>
              </div>
            ))
          }
        </Card>
      </div>

      <Card>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--text)' }}>Riepilogo Generale</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { label: 'Ore Totali', value: statsClienti.reduce((s, c) => s + c.ore, 0) + 'h', icon: '⏱' },
            { label: 'Corsi Completati', value: statsClienti.reduce((s, c) => s + c.completati, 0), icon: '✓' },
            { label: 'Totale Incassato', value: '€ ' + statsClienti.reduce((s, c) => s + c.fatturato, 0).toFixed(0), icon: '€' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center', padding: 16, background: 'var(--bg2)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 28 }}>{s.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)', marginTop: 4 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
