import { useCallback, useEffect, useState } from 'react'
import { Check, GraduationCap, X } from 'lucide-react'
import { useAuth } from '../context/auth.js'
import { api } from '../lib/api.js'
import { Alert, Button, EmptyState, Loading, PageTitle, Panel, SelectField, StatusPill, TextArea } from '../components/ui/Primitives.jsx'
import { formatDate } from '../lib/formatDate.js'

const reviewers = ['ADMIN', 'STAFF']

export function AssistancePage() {
  const { user } = useAuth()
  const staff = reviewers.includes(user.role)
  const [programs, setPrograms] = useState([])
  const [applications, setApplications] = useState([])
  const [statement, setStatement] = useState('')
  const [programId, setProgramId] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async () => {
    const [programResult, appResult] = await Promise.all([api('/assistance/programs'), api('/assistance/applications')])
    setPrograms(programResult.data); setApplications(appResult.data)
    if (!programId && programResult.data[0]) setProgramId(programResult.data[0].id)
  }, [programId])

  useEffect(() => {
    let active = true
    Promise.all([api('/assistance/programs'), api('/assistance/applications')])
      .then(([programResult, appResult]) => {
        if (!active) return
        setPrograms(programResult.data); setApplications(appResult.data)
        if (programResult.data[0]) setProgramId(programResult.data[0].id)
      })
      .catch((e) => { if (active) setError(e.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function submit(e) {
    e.preventDefault(); setError(''); setNotice(''); setBusyId('submit')
    try {
      const result = await api(`/assistance/programs/${programId}/applications`, { method: 'POST', body: { statement } })
      setNotice(`Application submitted: ${result.data.status.toLowerCase()}.`); setStatement(''); await refresh()
    } catch (e2) { setError(e2.message) } finally { setBusyId('') }
  }

  async function review(application, decision) {
    setBusyId(application.id); setError(''); setNotice('')
    try {
      await api(`/assistance/applications/${application.id}/review`, { method: 'PATCH', body: { decision, reviewerNote: decision === 'REJECTED' ? 'Synthetic demo review.' : 'Approved in the synthetic demo.' } })
      setNotice(decision === 'REJECTED' ? 'Application rejected. The oldest waitlisted application moved into review.' : 'Application approved.')
      await refresh()
    } catch (e) { setError(e.message) } finally { setBusyId('') }
  }

  const pending = applications.filter((item) => item.status === 'PENDING').length
  const waiting = applications.filter((item) => item.status === 'WAITLISTED').length
  return <>
    <PageTitle eyebrow="Learning opportunities" title={staff ? 'Education support review' : 'Education support'} description={staff ? 'Review synthetic requests and monitor the ordered waitlist.' : 'Submit a fictional application and follow its review status.'} action={staff && <div className="flex gap-2"><span className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">{pending} pending</span><span className="rounded-xl bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-800">{waiting} waitlisted</span></div>} />
    {error && <div className="mb-4"><Alert>{error}</Alert></div>}{notice && <div className="mb-4"><Alert tone="success">{notice}</Alert></div>}
    {!staff && <Panel className="mb-5"><div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-700"><GraduationCap /></span><div><h2 className="font-bold text-navy-950">New application</h2><p className="mt-1 text-xs text-slate-500">Your statement and status are synthetic demo information.</p></div></div>{loading ? <Loading /> : programs.length ? <form onSubmit={submit} className="space-y-4"><SelectField label="Program" value={programId} onChange={(e) => setProgramId(e.target.value)}>{programs.map((program) => <option key={program.id} value={program.id}>{program.name} · {Math.max(0, program.capacity - program.usedSlots)} seats available</option>)}</SelectField><TextArea label="Why are you applying?" minLength={20} maxLength={2000} required rows={4} value={statement} onChange={(e) => setStatement(e.target.value)} placeholder="Write a fictional statement for the demo…" /><Button type="submit" disabled={busyId === 'submit'}>{busyId === 'submit' ? 'Submitting…' : 'Submit application'}</Button></form> : <EmptyState title="No open programs">There are no demo assistance programs available.</EmptyState>}</Panel>}
    <Panel><div className="mb-5"><h2 className="font-bold text-navy-950">{staff ? 'All applications' : 'My applications'}</h2><p className="mt-1 text-xs text-slate-500">{staff ? 'Waitlist order follows submission time.' : 'Updates are returned directly by the demo API.'}</p></div>{loading ? <Loading label="Loading applications…" /> : applications.length ? <div className="space-y-3">{applications.map((item) => <article key={item.id} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-navy-950">{item.program.name}</h3><StatusPill status={item.status} />{item.status === 'WAITLISTED' && <span className="text-xs text-violet-700">Waitlist position #{applications.filter((other) => other.programId === item.programId && other.status === 'WAITLISTED' && new Date(other.createdAt) <= new Date(item.createdAt)).length}</span>}</div><p className="mt-2 text-sm leading-5 text-slate-600">{item.statement}</p><p className="mt-2 text-xs text-slate-400">{staff ? `${item.youth.firstName} ${item.youth.lastName} · ${item.youth.reference} · ` : ''}Submitted {formatDate(item.createdAt, { dateStyle: 'medium' })}</p>{item.reviewerNote && <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">Review note: {item.reviewerNote}</p>}</div>{staff && item.status === 'PENDING' && <div className="flex shrink-0 gap-2"><Button variant="secondary" disabled={busyId === item.id} onClick={() => review(item, 'REJECTED')}><X size={15} />Reject</Button><Button disabled={busyId === item.id} onClick={() => review(item, 'APPROVED')}><Check size={15} />Approve</Button></div>}</div></article>)}</div> : <EmptyState title="No applications yet">{staff ? 'Submitted demo applications will appear here.' : 'Submit a new application to see its status here.'}</EmptyState>}</Panel>
  </>
}
