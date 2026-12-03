/**
 * Builds the Error object api.js throws for a non-OK HTTP response.
 *
 * Pure — takes already-known inputs (status/isJson/parsed data), no fetch,
 * no DOM, no `import.meta.env` — so the exact error contract (message,
 * status, details, data) is directly testable without needing Vite's env,
 * which api.js itself depends on at module load and which crashes under a
 * plain `node --test` run. Extracted only for that reason; behavior is
 * unchanged from what api.js constructed inline before.
 */
export function buildApiError({ status, isJson, data }) {
  const serverError = data?.error
  const message = isJson
    ? (typeof serverError === 'object' ? (serverError?.message ?? `Request failed (${status})`) : (serverError ?? `Request failed (${status})`))
    : (status >= 500
        ? 'Server temporarily unavailable. Please try again.'
        : `Request failed (${status})`)

  const err = new Error(message)
  err.status  = status
  err.details = serverError?.details ?? data?.details
  err.code = typeof serverError === 'object' ? serverError?.code : undefined
  // Full parsed error body, namespaced so it can never collide with
  // err.message/err.status/err.details above — lets a caller read an
  // endpoint-specific field (e.g. the existing referenceNumber a SKEA
  // duplicate-application 409 already returns) without every caller
  // needing its own bespoke fetch/parse path.
  err.data = isJson ? data : undefined

  return err
}
