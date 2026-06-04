import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const STATI_COLORS = {
  disponibile: { bg: 'hsl(0,0%,18%)', text: 'hsl(0,0%,50%)', label: 'Disponibile' },
  approvato: { bg: 'hsl(32,26%,20%)', text: 'hsl(32,26%,65%)', label: 'Approvato' },
  in_corso: { bg: 'hsl(208,30%,20%)', text: 'hsl(208,30%,65%)', label: 'In Corso' },
  finito: { bg: 'hsl(120,20%,18%)', text: 'hsl(120,30%,55%)', label: 'Finito' },
  da_fatturare: { bg: 'hsl(157,29%,20%)', text: 'hsl(157,29%,60%)', label: 'Da Fatturare' },
  fatturato: { bg: 'hsl(270,25%,20%)', text: 'hsl(270,35%,65%)', label: 'Fatturato' },
  pagato: { bg: 'hsl(120,30%,15%)', text: 'hsl(120,40%,50%)', label: 'Pagato' },
  no_docente: { bg: 'hsl(0,40%,18%)', text: 'hsl(0,40%,50%)', label: 'No (docente)' },
}

export default function CorsiFSE() {
  const [corsi, setCorsi] = useState([])
  const [alunni, setAlunni] = useState([])
  const [registro, setRegistro] = useState([])
  const [filtroCategoria, setFiltroCategoria] = useState('tutti')
  const [filtroCliente, setFiltroCliente] = useState('tutti')
  const [clienti, setClienti] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    const [{ data: c }, { data: a }, { data: r }, { data: cl }] = await Promise.all([
      supabase.from('corsi_fse').select('*').order('nome'),
      supabase.from('alunni').select('*, clienti(ragione_sociale, colore_hex)').order('cognome'),
      supabase.from('registro_fse').select('*'),
      supabase.from('clienti').select('id, ragione_sociale').eq('stato', 'attivo').order('ragione_sociale')
    ])
    setCorsi(c || [])
    setAlunni(a || [])
    setRegistro(r || [])
    setClienti(cl || [])
    setLoading(false)
  }

  async function updateStato(corsoId, alunnoId, newStato) {
    const existing = registro.find(r => r.corso_id === corsoId && r.alunno_id === alunnoId)
    if (existing) {
      await supabase.from('registro_fse').update({ stato: newStato }).eq('id', existing.id)
    } else {
      await supabase.from('registro_fse').insert({ corso_id: corsoId, alunno_id: alunnoId, stato: newStato })
    }
    fetchData()
  }

  function getStato(corsoId, alunnoId) {
    return registro.find(r => r.corso_id === corsoId && r.alunno_id === alunnoId)?.stato || 'disponibile'
  }

  function exportCSV() {
    const rows = [['Corso', 'Ore', 'Categoria', 'Alunno', 'Cliente', 'Stato']]
    corsi.forEach(c => {
      alunniFiltrati.forEach(a => {
        const stato = getStato(c.id, a.id)
        rows.push([c.nome, c.ore, c.categoria, `${a.nome} ${a.cognome}`, a.clienti?.ragione_sociale, stato])
      })
    })
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'registro_fse.csv'; a.click()
  }

  const corsiFiltrati = corsi.filter(c => filtroCategoria === 'tutti' || c.categoria === filtroCategoria)
  const alunniFiltrati = alunni.filter(a => filtroCliente === 'tutti' || a.cliente_id === filtroCliente)

  const STATIORDER = ['disponibile', 'approvato', 'in_corso', 'finito', 'da_fatturare', 'fatturato', 'pagato', 'no_docente']

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: '600', color: 'hsl(0,0%,96%)' }}>Registro FSE</h1>
          <p style={{ fontSize: '12px', color: 'hsl(0,0%,55%)', marginTop: '2px' }}>ConImpresa FVG — PS 11/23 e S4</p>
        </div>
        <button onClick={exportCSV} style={{ padding: '7px 14px', background: 'transparent', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,70%)', fontSize: '12px', cursor: 'pointer' }}>Esporta CSV</button>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
        <select value={filtroCategoria} onChange={e => setFiltroCategoria(e.target.value)} style={{ padding: '6px 10px', background: 'hsl(157,29%,14%)', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,75%)', fontSize: '12px' }}>
          <option value="tutti">Tutte le categorie</option>
          <option value="PS1123">PS 11/23</option>
          <option value="S4">S4</option>
        </select>
        <select value={filtroCliente} onChange={e => setFiltroCliente(e.target.value)} style={{ padding: '6px 10px', background: 'hsl(157,29%,14%)', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,75%)', fontSize: '12px' }}>
          <option value="tutti">Tutti i clienti</option>
          {clienti.map(c => <option key={c.id} value={c.id}>{c.ragione_sociale}</option>)}
        </select>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginLeft: '8px' }}>
          {Object.entries(STATI_COLORS).map(([k, v]) => (
            <span key={k} style={{ fontSize: '9px', padding: '2px 7px', borderRadius: '10px', background: v.bg, color: v.text }}>{v.label}</span>
          ))}
        </div>
      </div>

      {loading ? <p style={{ color: 'hsl(0,0%,50%)' }}>Caricamento...</p> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <thead>
              <tr style={{ background: 'hsl(157,29%,14%)', position: 'sticky', top: 0 }}>
                <th style={{ padding: '8px 10px', textAlign: 'left', color: 'hsl(0,0%,60%)', fontWeight: '500', fontSize: '10px', borderBottom: '1px solid hsl(0,0%,70%,0.1)', minWidth: '200px' }}>Corso</th>
                <th style={{ padding: '8px 6px', textAlign: 'center', color: 'hsl(0,0%,50%)', fontWeight: '500', fontSize: '10px', borderBottom: '1px solid hsl(0,0%,70%,0.1)', width: '40px' }}>Ore</th>
                {alunniFiltrati.map(a => (
                  <th key={a.id} style={{ padding: '6px 4px', textAlign: 'center', fontSize: '9px', color: a.clienti?.colore_hex || 'hsl(0,0%,55%)', fontWeight: '500', borderBottom: '1px solid hsl(0,0%,70%,0.1)', minWidth: '80px', borderLeft: `2px solid ${a.clienti?.colore_hex || 'hsl(0,0%,20%)'}` }}>
                    <div>{a.nome}</div>
                    <div style={{ color: 'hsl(0,0%,45%)', fontSize: '8px' }}>{a.clienti?.ragione_sociale?.split(' ')[0]}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {corsiFiltrati.map((corso, i) => (
                <tr key={corso.id} style={{ borderBottom: '1px solid hsl(0,0%,70%,0.06)', background: i % 2 === 0 ? 'hsl(157,29%,11%)' : 'hsl(157,29%,12%)' }}>
                  <td style={{ padding: '7px 10px' }}>
                    <div style={{ fontWeight: '500', color: 'hsl(0,0%,85%)', fontSize: '11px' }}>{corso.nome}</div>
                    <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '8px', background: corso.categoria === 'S4' ? 'hsl(157,29%,20%)' : 'hsl(270,25%,20%)', color: corso.categoria === 'S4' ? 'hsl(157,29%,60%)' : 'hsl(270,35%,65%)' }}>{corso.categoria}</span>
                  </td>
                  <td style={{ padding: '7px 6px', textAlign: 'center', color: 'hsl(0,0%,55%)' }}>{corso.ore}</td>
                  {alunniFiltrati.map(alunno => {
                    const stato = getStato(corso.id, alunno.id)
                    const sc = STATI_COLORS[stato] || STATI_COLORS.disponibile
                    return (
                      <td key={alunno.id} style={{ padding: '4px', textAlign: 'center', borderLeft: '1px solid hsl(0,0%,70%,0.06)' }}>
                        <select value={stato} onChange={e => updateStato(corso.id, alunno.id, e.target.value)}
                          style={{ fontSize: '9px', padding: '3px 4px', background: sc.bg, color: sc.text, border: 'none', borderRadius: '6px', cursor: 'pointer', width: '100%', textAlign: 'center' }}>
                          {STATIORDER.map(s => <option key={s} value={s}>{STATI_COLORS[s].label}</option>)}
                        </select>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
