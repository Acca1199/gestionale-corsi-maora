import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { PageHeader, Button, Modal, Input, Select, Textarea, Spinner, STATO_COLORS, STATO_LABELS } from '../components/ui'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'

const STATI = ['approvato_da_avviare', 'in_partenza', 'in_corso', 'finito']
const FONDI = ['FSE', 'Formazienda', 'For.te', 'Fondimpresa', 'altro']

function ApprovazioneForm({ approvazione, clienti, alunni, docenti, onSave, onCancel }) {
  const [form, setForm] = useState({
    cliente_id: approvazione?.cliente_id || '',
    alunno_id: approvazione?.alunno_id || '',
    corso_nome: approvazione?.corso_nome || '',
    ore: approvazione?.ore || 8,
    fondo: approvazione?.fondo || 'FSE',
    docente_id: approvazione?.docente_id || '',
    stato: approvazione?.stato || 'approvato_da_avviare',
    stato_calendario: approvazione?.stato_calendario || 'da_fare',
    data_partenza: approvazione?.data_partenza || '',
    note: approvazione?.note || '',
  })
  const [saving, setSaving] = useState(false)
  const alunniFiltrati = alunni.filter(a => !form.cliente_id || a.cliente_id === form.cliente_id)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Select label="Cliente" value={form.cliente_id} onChange={e => setForm(f => ({ ...f, cliente_id: e.target.value, alunno_id: '' }))} required>
          <option value="">Seleziona cliente</option>
          {clienti.map(c => <option key={c.id} value={c.id}>{c.ragione_sociale}</option>)}
        </Select>
        <Select label="Alunno" value={form.alunno_id} onChange={e => setForm(f => ({ ...f, alunno_id: e.target.value }))}>
          <option value="">Seleziona alunno</option>
          {alunniFiltrati.map(a => <option key={a.id} value={a.id}>{a.cognome} {a.nome}</option>)}
        </Select>
        <div style={{ gridColumn: '1/-1' }}>
          <Input label="Nome Corso" value={form.corso_nome} onChange={e => setForm(f => ({ ...f, corso_nome: e.target.value }))} required />
        </div>
        <Input label="Ore" type="number" value={form.ore} onChange={e => setForm(f => ({ ...f, ore: e.target.value }))} />
        <Select label="Fondo" value={form.fondo} onChange={e => setForm(f => ({ ...f, fondo: e.target.value }))}>
          {FONDI.map(f => <option key={f} value={f}>{f}</option>)}
        </Select>
        <Select label="Docente" value={form.docente_id} onChange={e => setForm(f => ({ ...f, docente_id: e.target.value }))}>
          <option value="">Nessun docente</option>
          {docenti.map(d => <option key={d.id} value={d.id}>{d.nome} {d.cognome}</option>)}
        </Select>
        <Select label="Stato" value={form.stato} onChange={e => setForm(f => ({ ...f, stato: e.target.value }))}>
          {STATI.map(s => <option key={s} value={s}>{STATO_LABELS[s]}</option>)}
        </Select>
        <Select label="Stato Calendario" value={form.stato_calendario} onChange={e => setForm(f => ({ ...f, stato_calendario: e.target.value }))}>
          <option value="da_fare">Da fare</option>
          <option value="fatto">Fatto</option>
        </Select>
        <Input label="Data Partenza" type="date" value={form.data_partenza} onChange={e => setForm(f => ({ ...f, data_partenza: e.target.value }))} />
        <div style={{ gridColumn: '1/-1' }}>
          <Textarea label="Note" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={2} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
        <Button variant="ghost" onClick={onCancel}>Annulla</Button>
        <Button type="submit" disabled={saving}>{saving ? '...' : (approvazione ? 'Salva' : 'Crea')}</Button>
      </div>
    </form>
  )
}

export default function Approvazioni() {
  const [approvazioni, setApprovazioni] = useState([])
  const [clienti, setClienti] = useState([])
  const [alunni, setAlunni] = useState([])
  const [docenti, setDocenti] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filtroStato, setFiltroStato] = useState('tutti')
  const [filtroFondo, setFiltroFondo] = useState('tutti')

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [apprRes, clientiRes, alunniRes, docentiRes] = await Promise.all([
      supabase.from('approvazioni').select('*, clienti(ragione_sociale, colore_hex), alunni(nome, cognome, tipo), profiles(nome, cognome)').order('created_at', { ascending: false }),
      supabase.from('clienti').select('id, ragione_sociale').order('ragione_sociale'),
      supabase.from('alunni').select('id, nome, cognome, cliente_id').order('cognome'),
      supabase.from('profiles').select('id, nome, cognome'),
    ])
    setApprovazioni(apprRes.data || [])
    setClienti(clientiRes.data || [])
    setAlunni(alunniRes.data || [])
    setDocenti(docentiRes.data || [])
    setLoading(false)
  }

  async function handleSave(form) {
    const payload = { ...form }
    if (!payload.alunno_id) delete payload.alunno_id
    if (!payload.docente_id) delete payload.docente_id
    if (!payload.data_partenza) delete payload.data_partenza
    if (editing) {
      const { error } = await supabase.from('approvazioni').update(payload).eq('id', editing.id)
      if (error) { alert('Errore: ' + error.message); return }
    } else {
      const { error } = await supabase.from('approvazioni').insert(payload)
      if (error) { alert('Errore: ' + error.message); return }
    }
    setShowForm(false); setEditing(null); loadAll()
  }

  async function handleDelete(id) {
    if (!confirm('Eliminare questa approvazione?')) return
    await supabase.from('approvazioni').delete().eq('id', id)
    loadAll()
  }

  async function handleStatoChange(id, stato) {
    await supabase.from('approvazioni').update({ stato }).eq('id', id)
    loadAll()
  }

  function exportCSV() {
    const header = ['Cliente', 'Alunno', 'Corso', 'Ore', 'Fondo', 'Docente', 'Stato', 'Data Partenza']
    const rows = filtered.map(a => [
      a.clienti?.ragione_sociale, `${a.alunni?.cognome || ''} ${a.alunni?.nome || ''}`,
      a.corso_nome, a.ore, a.fondo,
      a.profiles ? `${a.profiles.nome} ${a.profiles.cognome}` : '',
      STATO_LABELS[a.stato], a.data_partenza || ''
    ])
    const csv = [header, ...rows].map(r => r.map(v => `"${v || ''}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'approvazioni.csv'; a.click()
  }

  const filtered = approvazioni.filter(a => {
    if (filtroStato !== 'tutti' && a.stato !== filtroStato) return false
    if (filtroFondo !== 'tutti' && a.fondo !== filtroFondo) return false
    return true
  })

  if (loading) return <div style={{ padding: 32 }}><Spinner /></div>

  return (
    <div style={{ padding: 32 }}>
      <PageHeader title="Approvazioni" subtitle={`${approvazioni.length} approvazioni totali`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" onClick={exportCSV}>Esporta CSV</Button>
            <Button onClick={() => { setEditing(null); setShowForm(true) }}>+ Nuova</Button>
          </div>
        }
      />

      <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
        <select value={filtroStato} onChange={e => setFiltroStato(e.target.value)}
          style={{ padding: '7px 12px', borderRadius: 7, fontSize: 13, outline: 'none' }}>
          <option value="tutti">Tutti gli stati</option>
          {STATI.map(s => <option key={s} value={s}>{STATO_LABELS[s]}</option>)}
        </select>
        <select value={filtroFondo} onChange={e => setFiltroFondo(e.target.value)}
          style={{ padding: '7px 12px', borderRadius: 7, fontSize: 13, outline: 'none' }}>
          <option value="tutti">Tutti i fondi</option>
          {FONDI.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--bg2)' }}>
              {['Cliente', 'Alunno', 'Corso', 'Fondo', 'Docente', 'Data', 'Stato', ''].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: '1px solid var(--border)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: a.clienti?.colore_hex || 'var(--primary)' }} />
                    <span style={{ fontWeight: 500, color: 'var(--text)' }}>{a.clienti?.ragione_sociale}</span>
                  </div>
                </td>
                <td style={{ padding: '10px 12px', color: 'var(--text2)' }}>{a.alunni ? `${a.alunni.cognome} ${a.alunni.nome}` : '—'}</td>
                <td style={{ padding: '10px 12px', maxWidth: 160 }}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text)' }}>{a.corso_nome}</div>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ padding: '2px 7px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: 'var(--green-bg)', color: 'var(--green)' }}>{a.fondo}</span>
                </td>
                <td style={{ padding: '10px 12px', color: 'var(--text2)' }}>{a.profiles ? `${a.profiles.nome}` : '—'}</td>
                <td style={{ padding: '10px 12px', color: 'var(--text2)' }}>{a.data_partenza ? format(new Date(a.data_partenza), 'd MMM yy', { locale: it }) : '—'}</td>
                <td style={{ padding: '10px 12px' }}>
                  <select value={a.stato} onChange={e => handleStatoChange(a.id, e.target.value)}
                    style={{ padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: `1px solid ${STATO_COLORS[a.stato]}`, background: STATO_COLORS[a.stato] + '22', color: STATO_COLORS[a.stato], outline: 'none' }}>
                    {STATI.map(s => <option key={s} value={s}>{STATO_LABELS[s]}</option>)}
                  </select>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => { setEditing(a); setShowForm(true) }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text3)' }}>✏️</button>
                    <button onClick={() => handleDelete(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text3)' }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>Nessuna approvazione trovata</div>}
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null) }} title={editing ? 'Modifica Approvazione' : 'Nuova Approvazione'} width={620}>
        <ApprovazioneForm approvazione={editing} clienti={clienti} alunni={alunni} docenti={docenti} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null) }} />
      </Modal>
    </div>
  )
}
