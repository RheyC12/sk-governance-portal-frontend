import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildApiError } from './apiError.js'
import { resolveApiUrl } from './api.js'

test('API URL defaults to the local demo server and removes a trailing slash', () => {
  assert.equal(resolveApiUrl(undefined), 'http://localhost:4000/api')
  assert.equal(resolveApiUrl('http://localhost:4000/api/'), 'http://localhost:4000/api')
})

test('nested backend errors preserve message, code, details and HTTP status', () => {
  const error = buildApiError({
    status: 429,
    isJson: true,
    data: { error: { code: 'RATE_LIMITED', message: 'Try again shortly.', details: [{ path: ['email'], message: 'Too many attempts' }] } },
  })
  assert.equal(error.message, 'Try again shortly.')
  assert.equal(error.status, 429)
  assert.equal(error.code, 'RATE_LIMITED')
  assert.deepEqual(error.details, [{ path: ['email'], message: 'Too many attempts' }])
})
