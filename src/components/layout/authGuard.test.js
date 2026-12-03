import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { resolveAuthGuardDecision } from './authGuard.js'

// The exact guard /dashboard uses (see App.jsx): RequireAuth roles={['ADMIN','STAFF']}
const DASHBOARD_ROLES = ['ADMIN', 'STAFF']

describe('resolveAuthGuardDecision — /dashboard (roles=["ADMIN","STAFF"])', () => {
  test('ADMIN is allowed', () => {
    const decision = resolveAuthGuardDecision({ loading: false, user: { role: 'ADMIN' }, roles: DASHBOARD_ROLES })
    assert.deepEqual(decision, { type: 'allow' })
  })

  test('STAFF is allowed', () => {
    const decision = resolveAuthGuardDecision({ loading: false, user: { role: 'STAFF' }, roles: DASHBOARD_ROLES })
    assert.deepEqual(decision, { type: 'allow' })
  })

  test('YOUTH is denied and redirected home, not to an error page or a loop back to /dashboard', () => {
    const decision = resolveAuthGuardDecision({ loading: false, user: { role: 'YOUTH' }, roles: DASHBOARD_ROLES })
    assert.equal(decision.type, 'redirect')
    assert.equal(decision.to, '/')
    assert.notEqual(decision.to, '/dashboard')
  })

  test('an unauthenticated session (no user yet) is redirected to /login and remembers the destination', () => {
    const decision = resolveAuthGuardDecision({ loading: false, user: null, roles: DASHBOARD_ROLES })
    assert.equal(decision.type, 'redirect')
    assert.equal(decision.to, '/login')
    assert.equal(decision.rememberFrom, true)
  })

  test('still validating the session shows the loading state, not a premature redirect', () => {
    const decision = resolveAuthGuardDecision({ loading: true, user: null, roles: DASHBOARD_ROLES })
    assert.deepEqual(decision, { type: 'loading' })
  })

  test('loading takes priority even if a stale user object is already present', () => {
    const decision = resolveAuthGuardDecision({ loading: true, user: { role: 'YOUTH' }, roles: DASHBOARD_ROLES })
    assert.equal(decision.type, 'loading')
  })
})

describe('resolveAuthGuardDecision — routes with no role restriction (e.g. /events, /transparency)', () => {
  test('any authenticated role is allowed when roles is undefined', () => {
    for (const role of ['ADMIN', 'STAFF', 'YOUTH']) {
      assert.deepEqual(resolveAuthGuardDecision({ loading: false, user: { role }, roles: undefined }), { type: 'allow' })
    }
  })

  test('still redirects to /login when unauthenticated, regardless of role restriction', () => {
    const decision = resolveAuthGuardDecision({ loading: false, user: null, roles: undefined })
    assert.equal(decision.to, '/login')
  })
})
