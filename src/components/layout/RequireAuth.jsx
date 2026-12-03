import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { resolveAuthGuardDecision } from './authGuard.js'
import { useAuth } from '../../context/auth.js'

export function RequireAuth({ roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  const decision = resolveAuthGuardDecision({ loading, user, roles })
  if (decision.type === 'loading') return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Checking your demo session…</div>
  if (decision.type === 'redirect') return <Navigate to={decision.to} replace state={decision.rememberFrom ? { from: location } : undefined} />
  return <Outlet />
}
