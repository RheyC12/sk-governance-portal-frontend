import { useEffect, useState } from 'react'
import { Activity, CalendarDays, GraduationCap, UsersRound } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../lib/api.js'
import { EmptyState, Loading, PageTitle, Panel } from '../components/ui/Primitives.jsx'

const COLORS = ['#11a99a', '#e5a83b', '#8064c8', '#dc6b72']
const number = (value) => new Intl.NumberFormat('en').format(value || 0)

export function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => { api('/dashboard').then((result) => setData(result.data)).catch((e) => setError(e.message)).finally(() => setLoading(false)) }, [])

  return <>
    <PageTitle eyebrow="Community snapshot" title="Good morning" description="A real-time summary from the synthetic portfolio API." action={<span className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-500">Admin workspace</span>} />
    {error && <Panel className="mb-5"><EmptyState title="Dashboard unavailable">{error}</EmptyState></Panel>}
    {loading ? <Panel><Loading label="Loading dashboard aggregates…" /></Panel> : data && <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={UsersRound} label="Registered youth" value={data.youthCount} hint="Synthetic registry records" color="teal" />
        <Kpi icon={CalendarDays} label="Community events" value={data.eventCount} hint="Across the demo schedule" color="blue" />
        <Kpi icon={Activity} label="Event registrations" value={data.registrationCount} hint="Total participation" color="amber" />
        <Kpi icon={GraduationCap} label="Assistance applications" value={Object.values(data.applicationsByStatus || {}).reduce((sum, n) => sum + n, 0)} hint="All review states" color="violet" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_.85fr]">
        <Panel><div className="mb-5 flex items-start justify-between"><div><h2 className="font-bold text-navy-950">Event participation</h2><p className="mt-1 text-xs text-slate-500">Registrations across recent events</p></div><span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase text-teal-700">API data</span></div>{data.recentEvents?.length ? <div className="h-[275px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.recentEvents} margin={{ top: 8, right: 12, bottom: 25, left: -18 }}><CartesianGrid stroke="#edf1f5" vertical={false} /><XAxis dataKey="title" tick={{ fontSize: 10, fill: '#728197' }} interval={0} angle={-12} textAnchor="end" /><YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#728197' }} /><Tooltip /><Bar dataKey="registrations" name="Registrations" fill="#11a99a" radius={[6, 6, 0, 0]} maxBarSize={48} isAnimationActive={false} /></BarChart></ResponsiveContainer></div> : <EmptyState title="No events yet">Create a demo event to see participation here.</EmptyState>}</Panel>
        <Panel><div className="mb-5"><h2 className="font-bold text-navy-950">Education support</h2><p className="mt-1 text-xs text-slate-500">Applications by current status</p></div>{Object.keys(data.applicationsByStatus || {}).length ? <><div className="h-[190px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={Object.entries(data.applicationsByStatus).map(([name, value]) => ({ name, value }))} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={4} isAnimationActive={false}>{Object.keys(data.applicationsByStatus).map((status, i) => <Cell key={status} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="grid grid-cols-2 gap-2">{Object.entries(data.applicationsByStatus).map(([status, value], i) => <div key={status} className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} /><span className="text-xs capitalize text-slate-500">{status.toLowerCase()}</span><span className="ml-auto text-xs font-bold text-navy-900">{value}</span></div>)}</div></> : <EmptyState title="No applications yet">Applications will appear as fictional youth submit them.</EmptyState>}</Panel>
      </div>
      <Panel className="mt-5"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-navy-950">Recent events</h2><p className="mt-1 text-xs text-slate-500">Latest event activity returned by the API</p></div></div>{data.recentEvents?.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-slate-400"><tr><th className="pb-3 font-semibold">Event</th><th className="pb-3 font-semibold">Starts</th><th className="pb-3 text-right font-semibold">Registrations</th></tr></thead><tbody className="divide-y divide-slate-100">{data.recentEvents.map((event) => <tr key={event.id}><td className="py-3 font-semibold text-navy-900">{event.title}</td><td className="py-3 text-slate-500">{new Date(event.startsAt).toLocaleString()}</td><td className="py-3 text-right font-semibold text-navy-900">{number(event.registrations)}</td></tr>)}</tbody></table></div> : <EmptyState title="Nothing to show">The event list is empty.</EmptyState>}</Panel>
    </>}
  </>
}

function Kpi({ icon: Icon, label, value, hint, color }) {
  const palette = { teal: 'bg-teal-50 text-teal-700', blue: 'bg-blue-50 text-blue-700', amber: 'bg-amber-50 text-amber-700', violet: 'bg-violet-50 text-violet-700' }
  return <Panel className="!p-5"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold tracking-tight text-navy-950">{number(value)}</p><p className="mt-1 text-xs text-slate-400">{hint}</p></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${palette[color]}`}><Icon size={19} /></span></div></Panel>
}
