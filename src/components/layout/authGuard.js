/**
 * Pure decision logic behind RequireAuth.jsx.
 *
 * Extracted so the route-guard behavior itself — not just its JSX — is
 * directly testable with node:test, without introducing a component-
 * rendering test framework this project doesn't otherwise use. RequireAuth
 * is the only caller; this is a refactor of where the decision is computed,
 * not a change to what it decides.
 */
export function resolveAuthGuardDecision({ loading, user, roles }) {
  // Still checking localStorage / validating the token with the backend.
  if (loading) return { type: 'loading' }

  // No user after loading → go to login, remember where they came from.
  if (!user) return { type: 'redirect', to: '/login', rememberFrom: true }

  // Logged in but wrong role for this route.
  if (roles && !roles.includes(user.role)) return { type: 'redirect', to: '/' }

  return { type: 'allow' }
}
