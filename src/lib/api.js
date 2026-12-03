import { buildApiError } from './apiError.js'
import { getSessionToken, notifySessionExpired } from './session.js'

export function resolveApiUrl(configured) {
  return (configured || 'http://localhost:4000/api').replace(/\/$/, '')
}

export const API_URL = resolveApiUrl(import.meta.env?.VITE_API_URL)

export async function api(path, { method = 'GET', body, signal, auth = true } = {}) {
  const token = auth ? getSessionToken() : null
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('The API is unavailable. Start the local backend and try again.', { cause: error })
  }

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  let data = {}
  if (isJson) {
    try { data = await response.json() } catch { data = {} }
  }
  if (!response.ok) {
    const error = buildApiError({ status: response.status, isJson, data })
    if (response.status === 401 && token) notifySessionExpired()
    throw error
  }
  return data
}
