import { AlertCircle, CheckCircle2, LoaderCircle } from 'lucide-react'

export function PageTitle({ eyebrow, title, description, action }) {
  return <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-teal-600">{eyebrow}</p><h1 className="text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}</div>{action}</div>
}

export function Panel({ children, className = '' }) {
  return <section className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-panel sm:p-6 ${className}`}>{children}</section>
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const colors = variant === 'secondary' ? 'border border-slate-200 bg-white text-navy-800 hover:bg-slate-50' : variant === 'danger' ? 'bg-rose-600 text-white hover:bg-rose-700' : variant === 'ghost' ? 'text-slate-600 hover:bg-slate-100' : 'bg-navy-950 text-white hover:bg-navy-800'
  return <button className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${colors} ${className}`} {...props}>{children}</button>
}

export function Field({ label, hint, className = '', ...props }) {
  return <label className={`block text-sm font-medium text-slate-700 ${className}`}>{label}<input className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" {...props} />{hint && <span className="mt-1.5 block text-xs text-slate-400">{hint}</span>}</label>
}

export function SelectField({ label, children, ...props }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<select className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" {...props}>{children}</select></label>
}

export function TextArea({ label, ...props }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<textarea className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" {...props} /></label>
}

export function Alert({ children, tone = 'error' }) {
  const Icon = tone === 'success' ? CheckCircle2 : AlertCircle
  const colors = tone === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`flex gap-2.5 rounded-xl border px-4 py-3 text-sm ${colors}`}><Icon size={18} className="mt-0.5 shrink-0" /><span>{children}</span></div>
}

export function Loading({ label = 'Loading…' }) {
  return <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500"><LoaderCircle size={18} className="animate-spin" />{label}</div>
}

export function EmptyState({ title, children }) {
  return <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center"><p className="font-semibold text-navy-900">{title}</p><p className="mt-1.5 text-sm text-slate-500">{children}</p></div>
}

export function StatusPill({ status }) {
  const styles = { APPROVED: 'bg-emerald-50 text-emerald-700', PENDING: 'bg-amber-50 text-amber-700', WAITLISTED: 'bg-violet-50 text-violet-700', REJECTED: 'bg-rose-50 text-rose-700' }
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || 'bg-slate-100 text-slate-600'}`}>{status?.toLowerCase().replace('_', ' ') || 'Unknown'}</span>
}

