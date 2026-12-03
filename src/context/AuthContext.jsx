import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import { clearSessionToken, onSessionExpired, setSessionToken } from '../lib/session.js'
import { AuthContext } from './auth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  const logout = useCallback(() => {
    clearSessionToken()
    setUser(null)
  }, [])

  useEffect(() => {
    onSessionExpired(logout)
    return () => onSessionExpired(() => {})
  }, [logout])

  const login = useCallback(async (email, password) => {
    const result = await api('/auth/login', { method: 'POST', body: { email, password }, auth: false })
    setSessionToken(result.token)
    setUser(result.user)
    return result.user
  }, [])

  const value = useMemo(() => ({ user, loading: false, login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
