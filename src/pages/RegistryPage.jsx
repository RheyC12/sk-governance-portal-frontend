import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, UsersRound } from 'lucide-react'
import { api } from '../lib/api.js'
import { EmptyState, Field, Loading, PageTitle, Panel } from '../components/ui/Primitives.jsx'

export function RegistryPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      setLoading(true); setError('')
      api(`/youth?page=${page}&pageSize=10&search=${encodeURIComponent(search)}`, { signal: controller.signal })
        .then(setResult).catch((e) => { if (e.name !== 'AbortError') setError(e.message) }).finally(() => setLoading(false))
    }, 220)
    return () => { clearTimeout(timer); controller.abort() }
  }, [search, page])

  return <>
    <PageTitle eyebrow="People & participation" title="Youth registry" description="Search and review synthetic demo records. The API returns only fictional profile fields." action={<span className="rounded-xl bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800">{result?.pagination?.total ?? '—'} records</span>} />
    <Panel><div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold text-navy-950">All registered youth</h2><p className="mt-1 text-xs text-slate-500">Use name, reference, or area to find a record</p></div><label className="relative block w-full sm:max-w-xs"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input aria-label="Search youth" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search registry…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" /></label></div>
      {error ? <EmptyState title="Registry unavailable">{error}</EmptyState> : loading ? <Loading label="Loading synthetic records…" /> : result?.data?.length ? <><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-[.13em] text-slate-400"><th className="pb-3 pl-2">Member</th><th className="pb-3">Reference</th><th className="pb-3">Age</th><th className="pb-3">Area</th><th className="pb-3 text-right pr-2">Joined</th></tr></thead><tbody className="divide-y divide-slate-100">{result.data.map((person) => <tr key={person.id} className="hover:bg-slate-50/70"><td className="py-3.5 pl-2"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xs font-bold text-navy-800">{person.firstName[0]}{person.lastName[0]}</span><span className="font-semibold text-navy-950">{person.firstName} {person.lastName}</span></div></td><td className="py-3.5 font-mono text-xs text-slate-500">{person.reference}</td><td className="py-3.5 text-slate-600">{person.age}</td><td className="py-3.5 text-slate-600">{person.barangay}</td><td className="py-3.5 pr-2 text-right text-xs text-slate-400">{new Date(person.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><p className="text-xs text-slate-500">Page {result.pagination.page} of {Math.max(result.pagination.totalPages, 1)} · {result.pagination.total} records</p><div className="flex gap-2"><button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"><ChevronLeft size={17} /></button><button aria-label="Next page" disabled={page >= result.pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"><ChevronRight size={17} /></button></div></div></> : <EmptyState title={search ? 'No matches found' : 'Registry is empty'}><UsersRound size={15} className="mr-1 inline" />Try a different term or add synthetic profiles using the demo seed.</EmptyState>}
    </Panel>
  </>
}
