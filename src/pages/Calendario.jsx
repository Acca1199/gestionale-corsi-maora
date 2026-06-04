import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWeekend, addMonths, subMonths } from 'date-fns'
import { it } from 'date-fns/locale'

const FESTIVI_2026 = ['2026-01-01','2026-01-06','2026-04-05','2026-04-06','2026-04-25','2026-05-01','2026-06-02','2026-08-15','2026-11-01','2026-12-08','2026-12-25','2026-12-26']

export default function Calendario() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [sessioni, setSessioni] = useState([])
  const [clienti, setClienti] = useState([])
  const [filtroDocente, setFiltroDocente] = useState('tutti')
  const [showForm, setShowForm] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [form, setForm] = useState({ cliente_id: '', corso_nome: '', docente: 'Matteo', fascia: 'AM', ora_inizio: '09:00', ora_fine: '13:00', note: '' })

  useEffect(() => { fetchData() }, [currentDate])

  async function fetchData() {
    const start = format(startOfMonth(currentDate), 'yyyy-MM-dd')
    const end = format(endOfMonth(currentDate), 'yyyy-MM-dd')
    const [{ data: s }, { data: c }] = await Promise.all([
      supabase.from('sessioni').select('*, clienti(ragione_sociale, colore_hex)').gte('data', start).lte('data', end),
      supabase.from('clienti').select('id, ragione_sociale, colore_hex').eq('stato', 'attivo').order('ragione_sociale')
    ])
    setSessioni(s || [])
    setClienti(c || [])
  }

  async function handleSave() {
    if (!form.cliente_id || !selectedSlot) return
    await supabase.from('sessioni').insert({
      ...form,
      data: format(selectedSlot.date, 'yyyy-MM-dd')
    })
    setShowForm(false)
    setForm({ cliente_id: '', corso_nome: '', docente: 'Matteo', fascia: 'AM', ora_inizio: '09:00', ora_fine: '13:00', note: '' })
    fetchData()
  }

  async function handleDelete(id) {
    await supabase.from('sessioni').delete().eq('id', id)
    fetchData()
  }

  const days = eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) })
  const today = new Date()

  function isFestivo(date) {
    return FESTIVI_2026.includes(format(date, 'yyyy-MM-dd'))
  }

  function getSessioniForSlot(date, fascia) {
    return sessioni.filter(s =>
      s.data === format(date, 'yyyy-MM-dd') &&
      s.fascia === fascia &&
      (filtroDocente === 'tutti' || s.docente === filtroDocente)
    )
  }

  function getCellBg(date) {
    if (isFestivo(date)) return 'hsl(32,26%,14%)'
    if (date.getDay() === 0) return 'hsl(157,20%,10%)'
    if (date.getDay() === 6) return 'hsl(157,20%,11%)'
    return 'hsl(157,29%,12%)'
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} style={{ background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,80%)', padding: '5px 10px', cursor: 'pointer', fontSize: '14px' }}>‹</button>
          <h1 style={{ fontSize: '18px', fontWeight: '600', color: 'hsl(0,0%,96%)', minWidth: '160px', textAlign: 'center' }}>
            {format(currentDate, 'MMMM yyyy', { locale: it }).replace(/^\w/, c => c.toUpperCase())}
          </h1>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} style={{ background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,80%)', padding: '5px 10px', cursor: 'pointer', fontSize: '14px' }}>›</button>
          <button onClick={() => setCurrentDate(new Date())} style={{ background: 'hsl(157,29%,22%)', border: '1px solid hsl(157,29%,35%)', borderRadius: '8px', color: 'hsl(157,29%,65%)', padding: '5px 12px', cursor: 'pointer', fontSize: '11px' }}>Oggi</button>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <select value={filtroDocente} onChange={e => setFiltroDocente(e.target.value)} style={{ padding: '5px 10px', background: 'hsl(157,29%,14%)', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,75%)', fontSize: '12px' }}>
            <option value="tutti">Tutti i docenti</option>
            <option value="Matteo">Solo Matteo</option>
            <option value="Caterina">Solo Caterina</option>
            <option value="Francesco">Solo Francesco</option>
          </select>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
          <thead>
            <tr style={{ background: 'hsl(157,29%,14%)' }}>
              <th style={{ padding: '8px 10px', fontSize: '10px', fontWeight: '500', color: 'hsl(0,0%,50%)', textAlign: 'left', width: '80px', borderBottom: '1px solid hsl(0,0%,70%,0.1)' }}>Giorno</th>
              <th style={{ padding: '8px 10px', fontSize: '10px', fontWeight: '500', color: 'hsl(32,26%,55%)', textAlign: 'left', borderBottom: '1px solid hsl(0,0%,70%,0.1)' }}>☀️ Mattina</th>
              <th style={{ padding: '8px 10px', fontSize: '10px', fontWeight: '500', color: 'hsl(32,26%,45%)', textAlign: 'left', borderBottom: '1px solid hsl(0,0%,70%,0.1)' }}>🌆 Pomeriggio</th>
            </tr>
          </thead>
          <tbody>
            {days.map(day => {
              const isToday = isSameDay(day, today)
              const festivo = isFestivo(day)
              const domenica = day.getDay() === 0
              const sabato = day.getDay() === 6
              const slotAM = getSessioniForSlot(day, 'AM')
              const slotPM = getSessioniForSlot(day, 'PM')
              const bg = getCellBg(day)

              return (
                <tr key={day.toISOString()} style={{ borderBottom: '1px solid hsl(0,0%,70%,0.08)' }}>
                  <td style={{ padding: '6px 10px', background: bg, verticalAlign: 'top' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                      <span style={{ fontWeight: '600', fontSize: '14px', color: isToday ? '#fff' : domenica || sabato ? 'hsl(0,0%,45%)' : 'hsl(0,0%,80%)', background: isToday ? 'hsl(157,29%,40%)' : 'transparent', borderRadius: isToday ? '50%' : '0', width: isToday ? '24px' : 'auto', height: isToday ? '24px' : 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {format(day, 'd')}
                      </span>
                      <span style={{ fontSize: '10px', color: festivo ? 'hsl(32,26%,45%)' : 'hsl(0,0%,40%)' }}>
                        {festivo ? 'FESTIVO' : format(day, 'EEE', { locale: it })}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '4px 6px', background: bg, verticalAlign: 'top', minWidth: '200px' }}>
                    {slotAM.map(s => (
                      <div key={s.id} style={{ background: s.clienti?.colore_hex ? `${s.clienti.colore_hex}22` : 'hsl(157,29%,18%)', borderLeft: `2px solid ${s.clienti?.colore_hex || 'hsl(157,29%,40%)'}`, borderRadius: '5px', padding: '4px 7px', marginBottom: '3px', cursor: 'pointer' }} onClick={() => handleDelete(s.id)}>
                        <div style={{ fontSize: '10px', fontWeight: '500', color: 'hsl(0,0%,85%)' }}>{s.clienti?.ragione_sociale}</div>
                        {s.corso_nome && <div style={{ fontSize: '9px', color: 'hsl(0,0%,55%)' }}>{s.corso_nome}</div>}
                        <div style={{ fontSize: '9px', color: 'hsl(0,0%,45%)' }}>{s.ora_inizio}–{s.ora_fine}</div>
                      </div>
                    ))}
                    {!festivo && (
                      <button onClick={() => { setSelectedSlot({ date: day, fascia: 'AM' }); setForm(f => ({ ...f, fascia: 'AM' })); setShowForm(true) }} style={{ width: '100%', padding: '5px', background: 'transparent', border: '1px dashed hsl(157,29%,22%)', borderRadius: '5px', color: 'hsl(157,29%,35%)', fontSize: '10px', cursor: 'pointer', marginTop: slotAM.length ? '3px' : '0' }}>
                        + mattina
                      </button>
                    )}
                  </td>
                  <td style={{ padding: '4px 6px', background: bg, verticalAlign: 'top', minWidth: '200px' }}>
                    {slotPM.map(s => (
                      <div key={s.id} style={{ background: s.clienti?.colore_hex ? `${s.clienti.colore_hex}22` : 'hsl(157,29%,18%)', borderLeft: `2px solid ${s.clienti?.colore_hex || 'hsl(157,29%,40%)'}`, borderRadius: '5px', padding: '4px 7px', marginBottom: '3px', cursor: 'pointer' }} onClick={() => handleDelete(s.id)}>
                        <div style={{ fontSize: '10px', fontWeight: '500', color: 'hsl(0,0%,85%)' }}>{s.clienti?.ragione_sociale}</div>
                        {s.corso_nome && <div style={{ fontSize: '9px', color: 'hsl(0,0%,55%)' }}>{s.corso_nome}</div>}
                        <div style={{ fontSize: '9px', color: 'hsl(0,0%,45%)' }}>{s.ora_inizio}–{s.ora_fine}</div>
                      </div>
                    ))}
                    {!festivo && (
                      <button onClick={() => { setSelectedSlot({ date: day, fascia: 'PM' }); setForm(f => ({ ...f, fascia: 'PM', ora_inizio: '14:00', ora_fine: '18:00' })); setShowForm(true) }} style={{ width: '100%', padding: '5px', background: 'transparent', border: '1px dashed hsl(32,26%,20%)', borderRadius: '5px', color: 'hsl(32,26%,35%)', fontSize: '10px', cursor: 'pointer', marginTop: slotPM.length ? '3px' : '0' }}>
                        + pomeriggio
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: 'hsl(157,29%,12%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '12px', width: '420px', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: 'hsl(0,0%,96%)' }}>
                Nuova sessione — {selectedSlot && format(selectedSlot.date, 'd MMMM', { locale: it })} {form.fascia === 'AM' ? 'mattina' : 'pomeriggio'}
              </span>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'hsl(0,0%,50%)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Cliente *</div>
                <select value={form.cliente_id} onChange={e => setForm(f => ({ ...f, cliente_id: e.target.value }))} style={{ width: '100%', padding: '7px 10px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '12px' }}>
                  <option value="">Seleziona cliente...</option>
                  {clienti.map(c => <option key={c.id} value={c.id}>{c.ragione_sociale}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Corso / descrizione</div>
                <input value={form.corso_nome} onChange={e => setForm(f => ({ ...f, corso_nome: e.target.value }))} placeholder="es. Business Model Canvas" style={{ width: '100%', padding: '7px 10px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '12px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Docente</div>
                  <select value={form.docente} onChange={e => setForm(f => ({ ...f, docente: e.target.value }))} style={{ width: '100%', padding: '7px 8px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '11px' }}>
                    <option>Matteo</option>
                    <option>Caterina</option>
                    <option>Francesco</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Inizio</div>
                  <input type="time" value={form.ora_inizio} onChange={e => setForm(f => ({ ...f, ora_inizio: e.target.value }))} style={{ width: '100%', padding: '7px 8px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '11px' }} />
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Fine</div>
                  <input type="time" value={form.ora_fine} onChange={e => setForm(f => ({ ...f, ora_fine: e.target.value }))} style={{ width: '100%', padding: '7px 8px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '11px' }} />
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'hsl(0,0%,55%)', marginBottom: '4px' }}>Note</div>
                <input value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="es. sede cliente, indirizzo..." style={{ width: '100%', padding: '7px 10px', background: 'hsl(157,29%,16%)', border: '1px solid hsl(0,0%,70%,0.15)', borderRadius: '8px', color: 'hsl(0,0%,85%)', fontSize: '12px' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
              <button onClick={() => setShowForm(false)} style={{ padding: '7px 16px', background: 'transparent', border: '1px solid hsl(0,0%,70%,0.2)', borderRadius: '8px', color: 'hsl(0,0%,70%)', fontSize: '12px', cursor: 'pointer' }}>Annulla</button>
              <button onClick={handleSave} style={{ padding: '7px 16px', background: 'hsl(157,29%,40%)', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px', cursor: 'pointer' }}>Salva sessione</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
