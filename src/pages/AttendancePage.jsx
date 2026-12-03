import { useEffect, useRef, useState } from 'react'
import { Camera, CheckCircle2, ScanLine, ShieldCheck } from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'
import { api } from '../lib/api.js'
import { Alert, Button, Field, Loading, PageTitle, Panel, SelectField } from '../components/ui/Primitives.jsx'

export function AttendancePage() {
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [camera, setCamera] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [events, setEvents] = useState([])
  const [eventId, setEventId] = useState('')
  const [loading, setLoading] = useState(true)
  const scanner = useRef(null)

  useEffect(() => {
    api('/events?status=all').then((result) => { setEvents(result.data); if (result.data[0]) setEventId(result.data[0].id) }).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  async function validate(value = token) {
    if (!eventId) { setError('Select the event this ticket belongs to.'); return }
    if (!value.trim()) { setError('Enter a QR ticket value or scan the ticket first.'); return }
    setBusy(true); setError(''); setSuccess('')
    try {
      await api(`/events/${eventId}/attendance`, { method: 'POST', body: { ticketToken: value.trim() } })
      setSuccess('Attendance confirmed. This ticket cannot be scanned again.')
      setToken('')
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  useEffect(() => () => { scanner.current?.stop().catch(() => {}); scanner.current?.clear().catch(() => {}) }, [])

  async function startCamera() {
    setError(''); setSuccess('')
    try {
      const instance = new Html5Qrcode('qr-reader')
      scanner.current = instance
      await instance.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 240, height: 240 } }, async (decoded) => {
        await instance.stop().catch(() => {})
        setCamera(false); setToken(decoded); await validate(decoded)
      }, () => {})
      setCamera(true)
    } catch { setError('Camera access is unavailable. Paste the QR ticket value below instead.') }
  }

  async function stopCamera() {
    try { await scanner.current?.stop(); scanner.current?.clear() } catch { /* scanner may already be stopped after a scan */ }
    scanner.current = null; setCamera(false)
  }

  return <>
    <PageTitle eyebrow="On-site operations" title="Attendance check-in" description="Scan the synthetic event QR or paste its ticket value. Each ticket is accepted once." />
    {loading ? <Panel><Loading label="Loading event list…" /></Panel> : !events.length ? <Panel><p className="text-sm text-slate-500">No events are available to scan against.</p></Panel> : <><div className="mb-5 max-w-xl"><SelectField label="Event for this scan" value={eventId} onChange={(e) => setEventId(e.target.value)}>{events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}</SelectField></div><div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]"><Panel><div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-700"><ScanLine size={20} /></span><div><h2 className="font-bold text-navy-950">Scan a ticket</h2><p className="mt-1 text-xs text-slate-500">Camera access starts only when you press the button.</p></div></div>{error && <div className="mt-5"><Alert>{error}</Alert></div>}{success && <div className="mt-5"><Alert tone="success">{success}</Alert></div>}<div id="qr-reader" className="mt-5 overflow-hidden rounded-xl [&_video]:rounded-xl [&_img]:mx-auto" />{camera ? <Button className="mt-4" variant="secondary" onClick={stopCamera}>Stop camera</Button> : <Button className="mt-4" variant="secondary" onClick={startCamera}><Camera size={16} />Start camera scanner</Button>}</Panel><Panel><div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><ShieldCheck size={20} /></span><div><h2 className="font-bold text-navy-950">Manual validation</h2><p className="mt-1 text-xs text-slate-500">A repeated scan returns a conflict response.</p></div></div><form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); validate() }}><Field label="Ticket value" placeholder="Paste the token decoded from a demo QR" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" /><Button type="submit" disabled={busy}>{busy ? 'Validating…' : 'Confirm attendance'}<CheckCircle2 size={16} /></Button></form></Panel></div></>}
  </>
}
