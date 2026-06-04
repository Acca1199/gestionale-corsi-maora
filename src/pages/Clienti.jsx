import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Clienti() {
  const [clienti, setClienti] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({
    ragione_sociale: '', indirizzo: '', link_maps: '',
    stato: 'attivo', colore_hex: '#1D9E75',
    referente_nome: '', referente_telefono: '', referente_email: '',
    servizi: [], fondi: [], note: ''
  })
  const [alunni, setAlunni] = useState([])

  useEffect(() => { fetchClienti() }, [])

  async function fetchClienti() {
    setLoading(true)
    const { data } = await supabase.from('clienti').select('*').order('ragione_sociale')
    setClienti(data || [])
    setLoading(false)
  }

  async function handleSave() {
    const payload = { ...form }
    let clienteId
    if (selected) {
      await supabase.from('clienti').update(payload).eq('id', selected.id)
      clienteId = selected.id
      await supabase.from('alunni').delete().eq('cliente_id', clienteId)
    } else {
      const { data } = await supabase.from('clienti').insert(payload).select().single()
      clienteId = data.id
    }
    if (alunni.length > 0) {
      await supabase.from('alunni').insert(alunni.map(a => ({ ...a, cliente_id: clienteId })))
    }
    setShowForm(false)
    setSelected(null)
    resetForm()
    fetchClienti()
  }

  async function handleEdit(c) {
    setSelected(c)
    setForm({
      ragione_sociale: c.ragione_sociale || '',
      indirizzo: c.indirizzo || '',
      link_maps: c.link_maps || '',
      stato: c.stato || 'attivo',
      colore_hex: c.colore_hex || '#1D9E75',
      referente_nome: c.referente_nome || '',
      referente_telefono: c.referente_telefono || '',
      referente_email: c.referente_email || '',
      servizi: c.servizi || [],
      fondi: c.fondi || [],
      note: c.note || ''
    })
    const { data } = await supabase.from('alunni').select('*').eq('cliente_id', c.id)
    setAlunni(data || [])
    setShowForm(true)
  }

  function resetForm() {
    setForm({ ragione_sociale: '', indirizzo: '', link_maps: '', stato: 'attivo', colore_hex: '#1D9E75', referente_nome: '', referente_telefono: '', referente_email: '', servizi: [], fondi: [], note: '' })
    setAlunni([])
  }

  function toggleChip(field, val) {
    setForm(f => ({
      ...f,
      [field]: f[field].includes(val) ? f[field].filter(x => x !== val) : [...f[field], val]
    }))
  }

  const filtered = clienti.filter(c => c.ragione_sociale?.toLowerCase().includes(search.toLowerCase()))
  const SERVIZI = ['social', 'formazione', 'foto_video']
  const FONDI = ['FSE', 'Formazienda', 'For.te', 'Fondimpresa', 'altro']
  const TIPI = ['titolare', 'dipendente', 'P.IVA', 'socio']

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: '600', color: 'hsl(0,0%,96%)' }}>Clienti</h1>
          <p style={{ fontSize: '12px', color: 'hsl(0,0%,55%)', marginTop: '2px' }}>{clienti.length} clienti registrati</p>
        </div>
        <button onClick={() => { resetForm(); setSelected(null); setShowForm(true) }} style={{ background: 'hsl(157,29%,40%)', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '13px', cursor: 'pointer' }}>
          + Nuovo Cliente
        </button>
      </div>

      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cerca cliente..." style={{ width: '100%', padding: '10px 14px', background: 'hsl(157,29%,14%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '13px', marginBottom: '16px' }} />

      {loading ? <p style={{ color: 'hsl(0,0%,50%)' }}>Caricamento...</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
          {filtered.map(c => (
            <div key={c.id} onClick={() => handleEdit(c)} style={{ background: 'hsl(157,29%,12%)', border: '1px solid hsl(0,0%,70%,0.12)', borderRadius: '12px', padding: '16px', cursor: 'pointer', borderLeft: `3px solid ${c.colore_hex || '#1D9E75'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '500', color: 'hsl(0,0%,90%)' }}>{c.ragione_sociale}</h3>
                {c.stato === 'non_attivo' && <span style={{ fontSize: '9px', background: 'hsl(0,0%,20%)', color: 'hsl(0,0%,50%)', padding: '2px 6px', borderRadius: '10px' }}>Non attivo</span>}
              </div>
              {c.indirizzo && <p style={{ fontSize: '11px', color: 'hsl(0,0%,50%)', marginTop: '4px' }}>{c.indirizzo}</p>}
              {c.referente_nome && <p style={{ fontSize: '11px', color: 'hsl(32,26%,55%)', marginTop: '4px' }}>{c.referente_nome} {c.referente_telefono && `· ${c.referente_telefono}`}</p>}
              {c.servizi?.length > 0 && (
                <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
                  {c.servizi.map(s => <span key={s} style={{ fontSize: '9px', padding: '2px 7px', borderRadius: '10px', background: 'hsl(157,29%,20%)', color: 'hsl(157,29%,60%)' }}>{s}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: 'hsl(157,29%,12%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '12px', width: '580px', maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid hsl(0,0%,70%,0.1)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '15px', fontWeight: '600', color: 'hsl(0,0%,96%)' }}>{selected ? 'Modifica cliente' : 'Nuovo cliente'}</span>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'hsl(0,0%,50%)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[['Ragione sociale *', 'ragione_sociale'], ['Indirizzo', 'indirizzo'], ['Link Google Maps', 'link_maps']].map(([label, key]) => (
                <div key={key}>
                  <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>{label}</div>
                  <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={{ width: '100%', padding: '7px 10px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '12px' }} />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Stato</div>
                  <select value={form.stato} onChange={e => setForm(f => ({ ...f, stato: e.target.value }))} style={{ width: '100%', padding: '7px 10px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '12px' }}>
                    <option value="attivo">Attivo</option>
                    <option value="non_attivo">Non attivo</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Colore calendario</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="color" value={form.colore_hex} onChange={e => setForm(f => ({ ...f, colore_hex: e.target.value }))} style={{ width: '32px', height: '32px', border: 'none', borderRadius: '6px', cursor: 'pointer' }} />
                    <span style={{ fontSize: '12px', color: 'hsl(0,0%,65%)' }}>{form.colore_hex}</span>
                  </div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(32,26%,55%)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.08em' }}>Referente principale</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  {[['Nome referente', 'referente_nome'], ['Telefono', 'referente_telefono'], ['Email', 'referente_email']].map(([label, key]) => (
                    <div key={key}>
                      <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>{label}</div>
                      <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={{ width: '100%', padding: '7px 8px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '11px' }} />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(32,26%,55%)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.08em' }}>Servizi attivi</div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {SERVIZI.map(s => (
                    <button key={s} onClick={() => toggleChip('servizi', s)} style={{ padding: '5px 12px', borderRadius: '20px', border: '1px solid', fontSize: '11px', cursor: 'pointer', background: form.servizi.includes(s) ? 'hsl(157,29%,22%)' : 'transparent', color: form.servizi.includes(s) ? 'hsl(157,29%,65%)' : 'hsl(0,0%,55%)', borderColor: form.servizi.includes(s) ? 'hsl(157,29%,35%)' : 'hsl(0,0%,70%,0.2)' }}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(32,26%,55%)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.08em' }}>Fondi associati</div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {FONDI.map(f => (
                    <button key={f} onClick={() => toggleChip('fondi', f)} style={{ padding: '5px 12px', borderRadius: '20px', border: '1px solid', fontSize: '11px', cursor: 'pointer', background: form.fondi.includes(f) ? 'hsl(32,26%,22%)' : 'transparent', color: form.fondi.includes(f) ? 'hsl(32,26%,65%)' : 'hsl(0,0%,55%)', borderColor: form.fondi.includes(f) ? 'hsl(32,26%,35%)' : 'hsl(0,0%,70%,0.2)' }}>{f}</button>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(32,26%,55%)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.08em' }}>Alunni / Referenti formazione</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 110px 90px 24px', gap: '4px', padding: '0 4px', marginBottom: '4px' }}>
                  {['Nome','Cognome','Tipo','Telefono',''].map((h,i) => <span key={i} style={{ fontSize: '9px', color: 'hsl(0,0%,40%)' }}>{h}</span>)}
                </div>
                {alunni.map((a, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 110px 90px 24px', gap: '4px', marginBottom: '4px' }}>
                    <input value={a.nome || ''} onChange={e => setAlunni(al => al.map((x,j) => j===i ? {...x, nome: e.target.value} : x))} placeholder="Nome" style={{ padding: '5px 8px', background: 'hsl(157,29%,15%)', border: '1px solid hsl(0,0%,70%,0.1)', borderRadius: '6px', color: 'hsl(0,0%,85%)', fontSize: '11px' }} />
                    <input value={a.cognome || ''} onChange={e => setAlunni(al => al.map((x,j) => j===i ? {...x, cognome: e.target.value} : x))} placeholder="Cognome" style={{ padding: '5px 8px', background: 'hsl(157,29%,15%)', border: '1px solid hsl(0,0%,70%,0.1)', borderRadius: '6px', color: 'hsl(0,0%,85%)', fontSize: '11px' }} />
                    <select value={a.tipo || 'dipendente'} onChange={e => setAlunni(al => al.map((x,j) => j===i ? {...x, tipo: e.target.value} : x))} style={{ padding: '5px 6px', background: 'hsl(157,29%,15%)', border: '1px solid hsl(0,0%,70%,0.1)', borderRadius: '6px', color: 'hsl(0,0%,85%)', fontSize: '11px' }}>
                      {TIPI.map(t => <option key={t}>{t}</option>)}
                    </select>
                    <input value={a.telefono || ''} onChange={e => setAlunni(al => al.map((x,j) => j===i ? {...x, telefono: e.target.value} : x))} placeholder="Tel" style={{ padding: '5px 8px', background: 'hsl(157,29%,15%)', border: '1px solid hsl(0,0%,70%,0.1)', borderRadius: '6px', color: 'hsl(0,0%,85%)', fontSize: '11px' }} />
                    <button onClick={() => setAlunni(al => al.filter((_,j) => j!==i))} style={{ background: 'none', border: 'none', color: 'hsl(0,60%,50%)', cursor: 'pointer', fontSize: '14px' }}>✕</button>
                  </div>
                ))}
                <button onClick={() => setAlunni(al => [...al, { nome: '', cognome: '', tipo: 'dipendente', telefono: '' }])} style={{ width: '100%', padding: '7px', background: 'hsl(157,29%,15%)', border: '1px dashed hsl(157,29%,30%)', borderRadius: '8px', color: 'hsl(157,29%,50%)', fontSize: '11px', cursor: 'pointer', marginTop: '4px' }}>
                  + Aggiungi alunno
                </button>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Note</div>
                <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={3} style={{ width: '100%', padding: '7px 10px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '12px', resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ padding: '14px 20px', borderTop: '1px solid hsl(0,0%,70%,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowForm(false)} style={{ padding: '7px 16px', background: 'transparent', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,70%)', fontSize: '12px', cursor: 'pointer' }}>Annulla</button>
              <button onClick={handleSave} style={{ padding: '7px 16px', background: 'hsl(157,29%,40%)', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px', cursor: 'pointer' }}>Salva cliente</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
