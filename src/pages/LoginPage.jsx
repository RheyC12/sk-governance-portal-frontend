import { useState } from 'react'
import { ArrowRight, Landmark, ShieldCheck } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth.js'
import { Alert, Button, Field } from '../components/ui/Primitives.jsx'

const accounts = [
  { role: 'Administrator', email: 'admin@example.test' },
  { role: 'Staff', email: 'staff@example.test' },
  { role: 'Youth', email: 'youth.one@example.test' },
]
const demoPassword = 'Demo-Only-Change-Me-2026!'

export function LoginPage() {
  const { user, login } = useAuth()
  const [email, setEmail] = useState('admin@example.test')
  const [password, setPassword] = useState(demoPassword)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  if (user) return <Navigate to={user.role === 'YOUTH' ? '/events' : '/dashboard'} replace />

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const account = await login(email, password)
      navigate(location.state?.from?.pathname || (account.role === 'YOUTH' ? '/events' : '/dashboard'), { replace: true })
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
    <section className="relative hidden overflow-hidden bg-navy-950 px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20"><div className="absolute -right-24 -top-28 h-96 w-96 rounded-full border border-white/10" /><div className="absolute -bottom-36 -left-24 h-[440px] w-[440px] rounded-full border border-white/10" /><div className="relative flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-teal-500"><Landmark size={23} /></div><div><p className="font-bold">SK Governance Portal</p><p className="text-xs text-slate-400">Sta. Rosa II · Portfolio demo</p></div></div><div className="relative max-w-xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-teal-200"><ShieldCheck size={14} />A synthetic civic technology demo</span><h1 className="mt-7 text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">Better services,<br /><span className="text-teal-300">closer to youth.</span></h1><p className="mt-6 max-w-md text-base leading-7 text-slate-300">A clear view of community programs, events, and education support — built to make local governance easier to navigate.</p></div><div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400"><span>Digital Youth &amp; Governance</span><span>Portfolio edition · Fictional data</span></div></section>
    <section className="flex items-center justify-center px-5 py-10 sm:px-10"><div className="w-full max-w-[440px]"><div className="mb-8 flex items-center gap-3 lg:hidden"><div className="grid h-10 w-10 place-items-center rounded-xl bg-navy-950 text-teal-300"><Landmark size={21} /></div><div><p className="font-bold text-navy-950">SK Governance Portal</p><p className="text-xs text-slate-500">Synthetic portfolio demo</p></div></div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-600">Welcome back</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-950">Sign in to your portal</h2><p className="mt-2 text-sm text-slate-500">Use a fictional demo account to explore role-based workflows.</p>
      <div className="mt-7 grid grid-cols-3 gap-2">{accounts.map((account) => <button key={account.role} onClick={() => { setEmail(account.email); setPassword(demoPassword); setError('') }} className={`rounded-xl border px-2 py-3 text-center text-xs font-semibold transition ${email === account.email ? 'border-teal-400 bg-teal-50 text-teal-800' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>{account.role}</button>)}</div>
      <form onSubmit={submit} className="mt-6 space-y-4">{error && <Alert>{error}</Alert>}<Field label="Email address" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /><Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /><Button type="submit" disabled={busy} className="mt-2 w-full">{busy ? 'Signing in…' : 'Sign in'}<ArrowRight size={16} /></Button></form>
      <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500"><span className="font-semibold text-slate-700">Demo password:</span> {demoPassword}<br />No personal information is collected. Session tokens remain in memory and clear when you sign out or close this tab.</div>
      <p className="mt-6 text-center text-[11px] text-slate-400">Synthetic records only · Not an operational public service</p>
    </div></section>
  </div>
}
