const BASE = '/api/caldav'

function toICalDate(dateStr, timeStr = '09:00') {
  const d = new Date(`${dateStr}T${timeStr}:00`)
  return d.toISOString().replace(/[-:]/g, '').replace('.000', '') + 'Z'
}

function buildEventData(sessione) {
  const summary = [
    sessione.clienti?.ragione_sociale,
    sessione.approvazione?.corso_nome,
  ].filter(Boolean).join(' – ')

  const description = [
    sessione.profiles ? `Docente: ${sessione.profiles.nome} ${sessione.profiles.cognome}` : '',
    sessione.fascia === 'AM' ? 'Mattina' : 'Pomeriggio',
    sessione.note || '',
  ].filter(Boolean).join('\n')

  const oraInizio = sessione.ora_inizio || (sessione.fascia === 'AM' ? '09:00' : '14:00')
  const oraFine = sessione.ora_fine || (sessione.fascia === 'AM' ? '13:00' : '18:00')

  return {
    uid: sessione.ical_uid || `maora-${sessione.id}@gestionale`,
    summary: summary || 'Sessione Formazione',
    location: sessione.clienti?.indirizzo || '',
    dtstart: toICalDate(sessione.data, oraInizio),
    dtend: toICalDate(sessione.data, oraFine),
    description,
  }
}

export async function caldavCreate(sessione) {
  const eventData = buildEventData(sessione)
  const res = await fetch(`${BASE}/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(eventData),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(`CalDAV create: ${err.error || res.status}`)
  }
  return res.json()
}

export async function caldavUpdate(sessione) {
  const eventData = buildEventData(sessione)
  const res = await fetch(`${BASE}/update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...eventData, href: sessione.ical_href }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(`CalDAV update: ${err.error || res.status}`)
  }
  return res.json()
}

export async function caldavDelete(icalUid, icalHref) {
  const res = await fetch(`${BASE}/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid: icalUid, href: icalHref }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(`CalDAV delete: ${err.error || res.status}`)
  }
  return res.json()
}

export async function caldavFetchEvents(startDate, endDate) {
  const params = new URLSearchParams({ start: startDate, end: endDate })
  const res = await fetch(`${BASE}/events?${params}`)
  if (!res.ok) return []
  const data = await res.json()
  return data.events || []
}
