import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { PageHeader, Button, Spinner, STATO_COLORS, STATO_LABELS } from '../components/ui'

const ENTI = ['Formazienda', 'For.te', 'Fondimpresa']
const STATI = ['disponibile', 'approvato_da_avviare', 'in_corso', 'finito', 'da_fatturare', 'fatturato', 'pagato']

export default function Fondi() {
  const [voci, setVoci] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtroEnte, setFiltroEnte] = useState('tutti')
  const [filtroAnno, setFiltroAnno] = useState('')

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const { data } = await supabase.from('approvazioni')
      .select('*, clienti(ragione_sociale, colore_hex), alunni(nome, cognome), profiles(nome, cognome)')
      .neq('fondo', 'FSE')
      .order('created_at', { ascending: false })
    setVoci(data || [])
    setLoading(false)
  }

  const filtered = voci.filter(v => {
    if (filtroEnte !== 'tutti' && v.fondo !== filtroEnte) return false
    if (filtroAnno && v.data_partenza && !v.data_partenza.startsWith(filtroAnno)) return false
    return true
  })

  function exportCSV() {
    const header = ['Cliente', 'Alunno', 'Corso', 'Ore', 'Ente', 'Anno', 'Stato']
    const rows = filtered.map(v => [
      v.clienti?.ragione_sociale, `${v.alunni?.cognome || ''} ${v.alunni?.nome || ''}`,
      v.corso_nome, v.ore, v.fondo, v.data_partenza?.slice(0, 4) || '', STATO_LABELS[v.stato]
    ])
    const csv = [header, ...rows].map(r => r.map(x => `"${x || ''}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'fondi.csv'; a.click()
  }

  if (loading) return <div style={{ padding: 32 }}><Spinner /></div>

  return (
    <div style={{ padding: 32 }}>
      <PageHeader title="Fondi Interprofessionali" subtitle="Formazienda · For.te · Fondimpresa"
        action={<Button variant="ghost" size="sm" onClick={exportCSV}>Esporta CSV</Button>}
      />

      <div style={{ marginBottom: 16, padding: '12px 16px', background: 'var(--accent-bg)', border: '1px solid hsl(208 30% 35% / 0.35)', borderRadius: 8, fontSize: 13, color: 'var(--text2)' }}>
        I corsi dei fondi interprofessionali sono gestiti tramite le <strong style={{ color: 'var(--text)' }}>Approvazioni</strong> con fondo ≠ FSE.
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <select value={filtroEnte} onChange={e => setFiltroEnte(e.target.value)}
          style={{ padding: '7px 12px', borderRadius: 7, fontSize: 13, outline: 'none' }}>
          <option value="tutti">Tutti gli enti</option>
          {ENTI.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
        <input type="number" min="2020" max="2030" placeholder="Anno" value={filtroAnno}
          onChange={e => setFiltroAnno(e.target.value)}
          style={{ padding: '7px 12px', borderRadius: 7, fontSize: 13, outline: 'none', width: 90 }} />
      </div>

      <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--bg2)' }}>
              {['Cliente', 'Alunno', 'Corso', 'Ore', 'Ente', 'Anno', 'Docente', 'Stato'].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: '1px solid var(--border)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(v => (
              <tr key={v.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: v.clienti?.colore_hex || 'var(--primary)' }} />
                    <span style={{ fontWeight: 500, color: 'var(--text)' }}>{v.clienti?.ragione_sociale}</span>
                  </div>
                </td>
                <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{v.alunni ? `${v.alunni.cognome} ${v.alunni.nome}` : '—'}</td>
                <td style={{ padding: '10px 14px', maxWidth: 160 }}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text)' }}>{v.corso_nome}</div>
                </td>
                <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{v.ore}h</td>
                <td style={{ padding: '10px 14px' }}>
                  <span style={{ padding: '2px 7px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: 'var(--accent-bg)', color: 'hsl(208,60%,60%)' }}>{v.fondo}</span>
                </td>
                <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{v.data_partenza?.slice(0, 4) || '—'}</td>
                <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{v.profiles ? `${v.profiles.nome}` : '—'}</td>
                <td style={{ padding: '10px 14px' }}>
                  <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, background: STATO_COLORS[v.stato] + '22', color: STATO_COLORS[v.stato], border: `1px solid ${STATO_COLORS[v.stato]}60` }}>
                    {STATO_LABELS[v.stato]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>Nessun corso trovato</div>}
      </div>
    </div>
  )
}
