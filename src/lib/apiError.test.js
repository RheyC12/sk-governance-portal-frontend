import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { buildApiError } from './apiError.js'

describe('buildApiError — the error-object contract every api.js caller relies on', () => {
  test('JSON error body: message comes from data.error, details/data both attached', () => {
    const err = buildApiError({ status: 422, isJson: true, data: { error: 'Validation failed', details: ['email: required'] } })
    assert.equal(err.message, 'Validation failed')
    assert.equal(err.status, 422)
    assert.deepEqual(err.details, ['email: required'])
    assert.deepEqual(err.data, { error: 'Validation failed', details: ['email: required'] })
  })

  test('a 409 duplicate-style response keeps its extra fields on err.data without colliding with err.status', () => {
    const err = buildApiError({
      status: 409, isJson: true,
      data: { error: 'You have already applied for this batch.', referenceNumber: 'DEMO-001', status: 'PENDING' },
    })
    // err.status must stay the HTTP status code, never overwritten by the
    // response body's own unrelated "status" field (an application status).
    assert.equal(err.status, 409)
    assert.equal(err.data.status, 'PENDING')
    assert.equal(err.data.referenceNumber, 'DEMO-001')
    assert.equal(err.message, 'You have already applied for this batch.')
  })

  test('non-JSON 5xx response gets a generic, safe message and no leaked body', () => {
    const err = buildApiError({ status: 502, isJson: false, data: {} })
    assert.equal(err.message, 'Server temporarily unavailable. Please try again.')
    assert.equal(err.status, 502)
    assert.equal(err.data, undefined)
  })

  test('non-JSON 4xx response falls back to a generic "Request failed (status)" message', () => {
    const err = buildApiError({ status: 404, isJson: false, data: {} })
    assert.equal(err.message, 'Request failed (404)')
    assert.equal(err.data, undefined)
  })

  test('JSON body with no `error` field still produces a safe fallback message', () => {
    const err = buildApiError({ status: 500, isJson: true, data: {} })
    assert.equal(err.message, 'Request failed (500)')
  })

  test('missing `details` on the body leaves err.details undefined, not null or an empty array', () => {
    const err = buildApiError({ status: 400, isJson: true, data: { error: 'Bad request' } })
    assert.equal(err.details, undefined)
  })

  test('the result is a real Error instance (existing callers do `err.message`, `throw err`, instanceof checks, etc.)', () => {
    const err = buildApiError({ status: 400, isJson: true, data: { error: 'x' } })
    assert.equal(err instanceof Error, true)
  })
})
