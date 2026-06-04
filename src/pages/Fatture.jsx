import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { PageHeader, Button, Modal, Input, Select, Textarea, Spinner, STATO_COLORS, STATO_LABELS } from '../components/ui'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'

const STATI = ['da_emettere', 'emessa', 'pagata']

function FatturaForm({ fattura, clienti, onSave, onCancel }) {
  const [form, setForm] = useState({
    cliente_id: fattura?.cliente_id || '',
    importo: fattura?.importo || '',
    numero: fattura?.numero || '',
    data_emissione: fattura?.data_emissione || '',
    stato: fattura?.stato || 'da_emettere',
    mese_incasso_previsto: fattura?.mese_incasso_previsto || '',
    note: fattura?.note || '',
  })
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ gridColumn: '1/-1' }}>
          <Select label="Cliente" value={form.cliente_id} onChange={e => setForm(f => ({ ...f, cliente_id: e.target.value }))} required>
            <option value="">Seleziona cliente</option>
            {clienti.map(c => <option key={c.id} value={c.id}>{c.ragione_sociale}</option>)}
          </Select>
        </div>
        <Input label="Importo (€)" type="number" value={form.importo} onChange={e => setForm(f => ({ ...f, importo: e.target.value }))} required />
        <Input label="Numero Fattura" value={form.numero} onChange={e => setForm(f => ({ ...f, numero: e.target.value }))} placeholder="es. 2024/001" />
        <Input label="Data Emissione" type="date" value={form.data_emissione} onChange={e => setForm(f => ({ ...f, data_emissione: e.target.value }))} />
        <Select label="Stato" value={form.stato} onChange={e => setForm(f => ({ ...f, stato: e.target.value }))}>
          {STATI.map(s => <option key={s} value={s}>{STATO_LABELS[s]}</option>)}
        </Select>
        <div style={{ gridColumn: '1/-1' }}>
          <Input label="Mese Incasso Previsto" type="month" value={form.mese_incasso_previsto?.slice(0, 7) || ''} onChange={e => setForm(f => ({ ...f, mese_incasso_previsto: e.target.value + '-01' }))} />
        </div>
        <div style={{ gridColumn: '1/-1' }}>
          <Textarea label="Note" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={2} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
        <Button variant="ghost" onClick={onCancel}>Annulla</Button>
        <Button type="submit" disabled={saving}>{saving ? '...' : (fattura ? 'Salva' : 'Crea Fattura')}</Button>
      </div>
    </form>
  )
}

export default function Fatture() {
  const [fatture, setFatture] = useState([])
  const [clienti, setClienti] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filtroStato, setFiltroStato] = useState('tutti')
  const [filtroMese, setFiltroMese] = useState('')

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [fattureRes, clientiRes] = await Promise.all([
      supabase.from('fatture').select('*, clienti(ragione_sociale, colore_hex)').order('created_at', { ascending: false }),
      supabase.from('clienti').select('id, ragione_sociale').order('ragione_sociale'),
    ])
    setFatture(fattureRes.data || [])
    setClienti(clientiRes.data || [])
    setLoading(false)
  }

  async function handleSave(form) {
    const payload = { ...form }
    if (!payload.numero) delete payload.numero
    if (!payload.data_emissione) delete payload.data_emissione
    if (!payload.mese_incasso_previsto) delete payload.mese_incasso_previsto
    if (!payload.cliente_id) delete payload.cliente_id
    if (editing) {
      const { error } = await supabase.from('fatture').update(payload).eq('id', editing.id)
      if (error) { alert('Errore: ' + error.message); return }
    } else {
      const { error } = await supabase.from('fatture').insert(payload)
      if (error) { alert('Errore: ' + error.message); return }
    }
    setShowForm(false); setEditing(null); loadAll()
  }

  async function handleDelete(id) {
    if (!confirm('Eliminare questa fattura?')) return
    await supabase.from('fatture').delete().eq('id', id)
    loadAll()
  }

  async function handleStatoChange(id, stato) {
    await supabase.from('fatture').update({ stato }).eq('id', id)
    loadAll()
  }

  function exportCSV() {
    const header = ['Cliente', 'Numero', 'Importo', 'Data Emissione', 'Stato', 'Mese Incasso']
    const rows = filtered.map(f => [
      f.clienti?.ragione_sociale, f.numero || '', f.importo,
      f.data_emissione || '', STATO_LABELS[f.stato],
      f.mese_incasso_previsto ? format(new Date(f.mese_incasso_previsto), 'MMMM yyyy', { locale: it }) : ''
    ])
    const csv = [header, ...rows].map(r => r.map(v => `"${v || ''}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'fatture.csv'; a.click()
  }

  const filtered = fatture.filter(f => {
    if (filtroStato !== 'tutti' && f.stato !== filtroStato) return false
    if (filtroMese && f.mese_incasso_previsto && !f.mese_incasso_previsto.startsWith(filtroMese)) return false
    return true
  })

  const totale = filtered.reduce((s, f) => s + Number(f.importo), 0)
  const pagato = filtered.filter(f => f.stato === 'pagata').reduce((s, f) => s + Number(f.importo), 0)
  const attesa = filtered.filter(f => f.stato !== 'pagata').reduce((s, f) => s + Number(f.importo), 0)

  if (loading) return <div style={{ padding: 32 }}><Spinner /></div>

  return (
    <div style={{ padding: 32 }}>
      <PageHeader title="Fatture" subtitle={`${fatture.length} fatture totali`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" onClick={exportCSV}>Esporta CSV</Button>
            <Button onClick={() => { setEditing(null); setShowForm(true) }}>+ Nuova Fattura</Button>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[{ label: 'Totale', value: totale, color: 'var(--primary)' }, { label: 'Incassato', value: pagato, color: 'var(--green)' }, { label: 'In Attesa', value: attesa, color: 'var(--orange)' }].map(s => (
          <div key={s.label} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 18px' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>€ {s.value.toFixed(2)}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <select value={filtroStato} onChange={e => setFiltroStato(e.target.value)}
          style={{ padding: '7px 12px', borderRadius: 7, fontSize: 13, outline: 'none' }}>
          <option value="tutti">Tutti gli stati</option>
          {STATI.map(s => <option key={s} value={s}>{STATO_LABELS[s]}</option>)}
        </select>
        <input type="month" value={filtroMese} onChange={e => setFiltroMese(e.target.value)}
          style={{ padding: '7px 12px', borderRadius: 7, fontSize: 13, outline: 'none' }} />
      </div>

      <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--bg2)' }}>
              {['Cliente', 'Numero', 'Importo', 'Data', 'Mese Incasso', 'Stato', ''].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: '1px solid var(--border)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(f => (
              <tr key={f.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: f.clienti?.colore_hex || 'var(--primary)' }} />
                    <span style={{ fontWeight: 500, color: 'var(--text)' }}>{f.clienti?.ragione_sociale || '—'}</span>
                  </div>
                </td>
                <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{f.numero || '—'}</td>
                <td style={{ padding: '10px 14px', fontWeight: 700, color: 'var(--text)' }}>€ {Number(f.importo).toFixed(2)}</td>
                <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{f.data_emissione ? format(new Date(f.data_emissione), 'd MMM yy', { locale: it }) : '—'}</td>
                <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{f.mese_incasso_previsto ? format(new Date(f.mese_incasso_previsto), 'MMM yyyy', { locale: it }) : '—'}</td>
                <td style={{ padding: '10px 14px' }}>
                  <select value={f.stato} onChange={e => handleStatoChange(f.id, e.target.value)}
                    style={{ padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: `1px solid ${STATO_COLORS[f.stato]}`, background: STATO_COLORS[f.stato] + '22', color: STATO_COLORS[f.stato], outline: 'none' }}>
                    {STATI.map(s => <option key={s} value={s}>{STATO_LABELS[s]}</option>)}
                  </select>
                </td>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => { setEditing(f); setShowForm(true) }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text3)' }}>✏️</button>
                    <button onClick={() => handleDelete(f.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text3)' }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>Nessuna fattura trovata</div>}
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null) }} title={editing ? 'Modifica Fattura' : 'Nuova Fattura'}>
        <FatturaForm fattura={editing} clienti={clienti} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null) }} />
      </Modal>
    </div>
  )
}
