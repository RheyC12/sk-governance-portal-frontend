import { useState } from 'react'
import { BarChart3, CalendarDays, ClipboardCheck, GraduationCap, Landmark, LogOut, Menu, UsersRound, X } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth.js'

const nav = [
  { to: '/dashboard', label: 'Overview', icon: BarChart3, roles: ['ADMIN', 'STAFF'] },
  { to: '/registry', label: 'Youth registry', icon: UsersRound, roles: ['ADMIN', 'STAFF'] },
  { to: '/events', label: 'Events', icon: CalendarDays },
  { to: '/attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'STAFF'] },
  { to: '/assistance', label: 'Education support', icon: GraduationCap },
]

function NavItems({ onNavigate }) {
  const { user } = useAuth()
  const items = nav.filter((item) => !item.roles || item.roles.includes(user?.role))
  return <nav aria-label="Main navigation" className="space-y-1">{items.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}><Icon size={18} strokeWidth={1.8} />{label}</NavLink>)}<NavLink to="/profile" onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}><UsersRound size={18} strokeWidth={1.8} />My profile</NavLink></nav>
}

export function AppShell() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const exit = () => { logout(); navigate('/login', { replace: true }) }
  return <div className="min-h-screen bg-paper">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy-950 px-5 py-6 lg:flex">
      <Brand />
      <p className="mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Workspace</p>
      <NavItems />
      <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4"><div className="flex items-center gap-3"><Avatar name={user?.displayName} /><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{user?.displayName}</p><p className="mt-0.5 text-xs text-slate-400">{user?.role?.toLowerCase()} account</p></div></div><button onClick={exit} className="mt-4 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white"><LogOut size={15} />Sign out</button></div>
    </aside>
    {open && <div className="fixed inset-0 z-40 lg:hidden"><button aria-label="Close navigation" className="absolute inset-0 bg-navy-950/50" onClick={() => setOpen(false)} /><aside className="relative flex h-full w-72 flex-col bg-navy-950 px-5 py-6"><div className="flex items-center justify-between"><Brand /><button className="text-slate-300" aria-label="Close menu" onClick={() => setOpen(false)}><X /></button></div><p className="mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Workspace</p><NavItems onNavigate={() => setOpen(false)} /><div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4"><div className="flex items-center gap-3"><Avatar name={user?.displayName} /><div><p className="text-sm font-semibold text-white">{user?.displayName}</p><p className="text-xs text-slate-400">{user?.role?.toLowerCase()} account</p></div></div><button onClick={exit} className="mt-4 flex items-center gap-2 px-2 py-2 text-xs text-slate-300"><LogOut size={15} />Sign out</button></div></aside></div>}
    <div className="lg:pl-64"><header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur sm:px-7 lg:px-10"><button className="rounded-lg p-2 text-navy-900 hover:bg-slate-100 lg:hidden" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={21} /></button><div className="hidden items-center gap-2 text-sm text-slate-500 sm:flex"><Landmark size={16} className="text-teal-600" />Community services <span className="text-slate-300">/</span> Sta. Rosa II</div><div className="ml-auto flex items-center gap-3"><span className="rounded-full border border-teal-100 bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700">Synthetic demo</span><button onClick={() => navigate('/profile')} className="flex items-center gap-2 rounded-full text-left"><Avatar name={user?.displayName} small /><span className="hidden text-sm font-medium text-navy-950 md:block">{user?.displayName}</span></button></div></header><main className="mx-auto max-w-[1480px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-10"><Outlet /></main><footer className="px-4 pb-8 text-center text-xs text-slate-400 lg:pl-64">Synthetic records only · Portfolio demonstration · No operational data</footer></div>
  </div>
}

function Brand() {
  return <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500 text-white"><Landmark size={21} /></div><div><p className="text-sm font-bold leading-tight text-white">SK Governance</p><p className="mt-1 text-[10px] font-medium uppercase tracking-[.17em] text-slate-400">Digital youth portal</p></div></div>
}

function Avatar({ name = 'Demo User', small = false }) {
  const initials = name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return <span className={`grid shrink-0 place-items-center rounded-full bg-teal-100 font-bold text-teal-800 ${small ? 'h-8 w-8 text-[10px]' : 'h-9 w-9 text-xs'}`}>{initials}</span>
}
