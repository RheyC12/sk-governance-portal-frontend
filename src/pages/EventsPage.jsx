import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Clock3, MapPin, Plus, QrCode, RefreshCw, UsersRound } from 'lucide-react'
import { useAuth } from '../context/auth.js'
import { api } from '../lib/api.js'
import { Alert, Button, EmptyState, Field, Loading, PageTitle, Panel } from '../components/ui/Primitives.jsx'
import { formatDate } from '../lib/formatDate.js'

const staffRoles = ['ADMIN', 'STAFF']
export function EventsPage() {
  const { user } = useAuth()
  const staff = staffRoles.includes(user.role)
  const [status, setStatus] = useState('upcoming')
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [tickets, setTickets] = useState({})
  const [showCreate, setShowCreate] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async () => {
    const [eventResult, registrationResult] = await Promise.all([
      api(`/events?status=${status}`),
      user.role === 'YOUTH' ? api('/me/registrations') : Promise.resolve({ data: [] }),
    ])
    setEvents(eventResult.data); setRegistrations(registrationResult.data)
  }, [status, user.role])

  useEffect(() => {
    let active = true
    Promise.all([api(`/events?status=${status}`), user.role === 'YOUTH' ? api('/me/registrations') : Promise.resolve({ data: [] })])
      .then(([eventResult, registrationResult]) => { if (active) { setEvents(eventResult.data); setRegistrations(registrationResult.data) } })
      .catch((e) => { if (active) setError(e.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [status, user.role])

  async function register(eventId) {
    setError(''); setNotice('')
    try {
      const result = await api(`/events/${eventId}/registrations`, { method: 'POST', body: {} })
      setTickets((current) => ({ ...current, [eventId]: result.data }))
      setNotice('You’re registered. Save this QR ticket; you can reissue it if you lose it.')
      await refresh()
    } catch (e) { setError(e.message) }
  }

  async function reissue(registration) {
    setError(''); setNotice('')
    try {
      const result = await api(`/events/${registration.event.id}/registrations/${registration.id}/ticket/reissue`, { method: 'POST', body: {} })
      setTickets((current) => ({ ...current, [registration.event.id]: result.data }))
      setNotice('A replacement ticket is ready. The previous QR is invalid now.')
      await refresh()
    } catch (e) { setError(e.message) }
  }

  const registrationByEvent = Object.fromEntries(registrations.map((item) => [item.event.id, item]))
  return <>
    <PageTitle eyebrow="Gather & connect" title="Community events" description={staff ? 'Create activities and follow registration capacity.' : 'Find a program, reserve your place, and keep your QR ticket safe.'} action={staff && <Button onClick={() => setShowCreate((value) => !value)}><Plus size={16} />{showCreate ? 'Close form' : 'Create event'}</Button>} />
    {error && <div className="mb-4"><Alert>{error}</Alert></div>}{notice && <div className="mb-4"><Alert tone="success">{notice}</Alert></div>}
    {showCreate && staff && <CreateEvent onCreated={async () => { setShowCreate(false); await refresh() }} />}
    {user.role === 'YOUTH' && <TicketShelf registrations={registrations} tickets={tickets} onReissue={reissue} />}
    <div className="mb-5 flex gap-2">{['upcoming', 'past'].map((value) => <button key={value} onClick={() => setStatus(value)} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${status === value ? 'bg-navy-950 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{value} events</button>)}</div>
    {loading ? <Panel><Loading label="Loading events from the API…" /></Panel> : events.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{events.map((event) => {
      const registration = registrationByEvent[event.id]
      const ticket = tickets[event.id]
      const full = event.registered >= event.capacity
      return <Panel key={event.id} className="flex flex-col !p-0"><div className="flex h-2 rounded-t-2xl bg-gradient-to-r from-teal-500 to-navy-700" /><div className="flex flex-1 flex-col p-5"><div className="flex items-start justify-between gap-2"><span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700">{status === 'past' ? 'Completed' : 'Upcoming'}</span>{registration?.checkedInAt && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase text-emerald-700">Attended</span>}</div><h2 className="mt-4 text-lg font-bold text-navy-950">{event.title}</h2><p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{event.description}</p><div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500"><p className="flex items-center gap-2"><CalendarDays size={15} className="text-teal-600" />{formatDate(event.startsAt)}</p><p className="flex items-center gap-2"><UsersRound size={15} className="text-teal-600" />{event.registered} of {event.capacity} registered</p><p className="flex items-center gap-2"><MapPin size={15} className="text-teal-600" />Community venue · Demo</p></div><div className="mt-auto pt-5">{user.role === 'YOUTH' && status === 'upcoming' && (registration ? <Button variant="secondary" className="w-full" disabled={Boolean(registration.checkedInAt)} onClick={() => reissue(registration)}><RefreshCw size={15} />{registration.checkedInAt ? 'Checked in' : ticket ? 'Reissue ticket' : 'Recover my ticket'}</Button> : <Button className="w-full" disabled={full} onClick={() => register(event.id)}><QrCode size={15} />{full ? 'Event is full' : 'Register and get QR'}</Button>)}</div>{ticket && <div className="mt-4 rounded-xl bg-slate-50 p-3 text-center"><img src={ticket.qrDataUrl} alt={`QR ticket for ${event.title}`} className="mx-auto h-40 w-40 rounded-lg bg-white p-2" /><p className="mt-2 text-[11px] text-slate-500">This QR was issued just now. Keep it private.</p></div>}</div></Panel>
    })}</div> : <Panel><EmptyState title={`No ${status} events`}>{staff ? 'Create an event to get the calendar started.' : 'Check back soon for new activities.'}</EmptyState></Panel>}
  </>
}

function CreateEvent({ onCreated }) {
  const [form, setForm] = useState({ title: '', description: '', startsAt: '', capacity: 20 })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try { await api('/events', { method: 'POST', body: { ...form, startsAt: new Date(form.startsAt).toISOString(), capacity: Number(form.capacity) } }); await onCreated() } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <Panel className="mb-5"><h2 className="mb-4 font-bold text-navy-950">Create a community event</h2>{error && <div className="mb-4"><Alert>{error}</Alert></div>}<form onSubmit={submit} className="grid gap-4 md:grid-cols-2"><Field label="Event title" minLength={3} maxLength={120} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Community Coding Workshop" /><Field label="Capacity" type="number" min="1" max="10000" required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /><label className="block text-sm font-medium text-slate-700 md:col-span-2">Description<textarea required maxLength={1000} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-teal-500" rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><Field label="Start date and time" type="datetime-local" required value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /><div className="flex items-end"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Create event'}<Clock3 size={15} /></Button></div></form></Panel>
}

function TicketShelf({ registrations, tickets, onReissue }) {
  if (!registrations.length) return <Panel className="mb-5 !p-4"><p className="text-sm text-slate-500">Your registrations will appear here. Ticket tokens are never stored in the browser; use <strong>Recover my ticket</strong> to issue a fresh QR when needed.</p></Panel>
  return <Panel className="mb-5 !p-4"><div className="flex items-center justify-between"><div><h2 className="font-bold text-navy-950">My event passes</h2><p className="mt-1 text-xs text-slate-500">Reissuing a ticket invalidates the previous QR.</p></div><QrCode className="text-teal-600" /></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{registrations.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-navy-950">{item.event.title}</p><p className="mt-1 text-xs text-slate-500">{formatDate(item.event.startsAt)} · {item.checkedInAt ? 'attended' : 'not checked in'}</p></div><Button variant="secondary" className="shrink-0 px-3" disabled={Boolean(item.checkedInAt)} onClick={() => onReissue(item)}><RefreshCw size={14} />{tickets[item.event.id] ? 'New QR' : 'Recover'}</Button></div>)}</div></Panel>
}
