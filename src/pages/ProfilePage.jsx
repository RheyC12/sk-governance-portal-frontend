import { useEffect, useState } from 'react'
import { KeyRound, LogOut, ShieldCheck, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth.js'
import { api } from '../lib/api.js'
import { Alert, Button, Loading, PageTitle, Panel } from '../components/ui/Primitives.jsx'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  useEffect(() => { api('/me').then((x) => setProfile(x.data)).catch((e) => setError(e.message)) }, [])
  function exit() { logout(); navigate('/login', { replace: true }) }
  return <>
    <PageTitle eyebrow="Account" title="My profile" description="This session exists only in memory for the current tab." />
    {error && <div className="mb-4"><Alert>{error}</Alert></div>}
    <div className="grid gap-5 lg:grid-cols-[1fr_.8fr]"><Panel><div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-lg font-bold text-teal-700">{user.displayName.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span><div><h2 className="text-lg font-bold text-navy-950">{user.displayName}</h2><p className="mt-1 text-sm text-slate-500">{user.email}</p></div></div>{profile ? <dl className="mt-7 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2"><Info label="Role" value={profile.role} /><Info label="Account ID" value={profile.id} /><Info label="Youth reference" value={profile.youth?.reference || 'Not linked'} /><Info label="Access" value="Demo API session" /></dl> : !error && <Loading label="Loading profile…" />}<div className="mt-7 border-t border-slate-100 pt-5"><Button variant="secondary" onClick={exit}><LogOut size={16} />Sign out</Button></div></Panel><Panel><div className="space-y-5"><div className="flex gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><KeyRound size={17} /></span><div><h3 className="text-sm font-semibold text-navy-950">Session security</h3><p className="mt-1 text-xs leading-5 text-slate-500">The JWT is held in memory only. Closing this tab clears it. If the API reports expiration, the app returns you to sign in.</p></div></div><div className="flex gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck size={17} /></span><div><h3 className="text-sm font-semibold text-navy-950">Synthetic demo</h3><p className="mt-1 text-xs leading-5 text-slate-500">Names, references, program statements, and accounts in this portfolio are fictional. This is not an operational public service.</p></div></div><div className="flex gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-600"><UserRound size={17} /></span><div><h3 className="text-sm font-semibold text-navy-950">Role-based access</h3><p className="mt-1 text-xs leading-5 text-slate-500">The server enforces account permissions on each protected API request.</p></div></div></div></Panel></div>
  </>
}

function Info({ label, value }) { return <div><dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt><dd className="mt-1.5 break-all text-sm font-semibold text-navy-900">{value}</dd></div> }
