import { test, expect } from '@playwright/test'

const apiUrl = process.env.VITE_API_URL || 'http://localhost:4000/api'
const password = 'Demo-Only-Change-Me-2026!'

async function signIn(page, email, role) {
  await page.goto('/login')
  if (role === 'Staff') await page.getByRole('button', { name: 'Staff', exact: true }).click()
  if (role === 'Youth') await page.getByRole('button', { name: 'Youth', exact: true }).click()
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password').fill(password)
  const responsePromise = page.waitForResponse((response) => response.url().endsWith('/auth/login') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Sign in' }).click()
  const response = await responsePromise
  expect(response.status()).toBe(200)
  return (await response.json()).token
}

async function signOut(page) {
  await page.getByRole('button', { name: 'Sign out' }).last().click()
  await expect(page.getByRole('heading', { name: 'Sign in to your portal' })).toBeVisible()
}

async function submitApplication(page, email, statement) {
  await signIn(page, email, 'Youth')
  await page.getByRole('link', { name: 'Education support' }).click()
  await page.getByLabel('Why are you applying?').fill(statement)
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByText(/Application submitted:/)).toBeVisible()
  const state = await page.getByText(/Application submitted:/).textContent()
  await signOut(page)
  return state
}

test('live API: dashboard, registry search/pagination, and youth role enforcement', async ({ page }) => {
  const adminToken = await signIn(page, 'admin@example.test', 'Admin')
  await expect(page.getByRole('heading', { name: 'Good morning' })).toBeVisible()
  const youthKpi = page.locator('section').filter({ has: page.getByText('Registered youth', { exact: true }) })
  await expect(youthKpi.getByText('4', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Youth registry' }).click()
  await page.getByRole('textbox', { name: 'Search youth' }).fill('YTH-DEMO-001')
  await expect(page.getByText('Alex Demo')).toBeVisible()
  await expect(page.getByText('1 records', { exact: true })).toBeVisible()

  const registry = await page.evaluate(async ({ apiUrl, adminToken }) => {
    const response = await fetch(`${apiUrl}/youth?page=2&pageSize=2&search=`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    return { status: response.status, body: await response.json() }
  }, { apiUrl, adminToken })
  expect(registry.status).toBe(200)
  expect(registry.body.pagination.page).toBe(2)
  expect(registry.body.data.length).toBeGreaterThan(0)

  await signOut(page)
  const youthToken = await signIn(page, 'youth.one@example.test', 'Youth')
  const forbidden = await page.evaluate(async ({ apiUrl, token }) => {
    const response = await fetch(`${apiUrl}/dashboard`, { headers: { Authorization: `Bearer ${token}` } })
    return response.status
  }, { apiUrl, token: youthToken })
  expect(forbidden).toBe(403)
  await page.evaluate(() => {
    window.history.pushState({}, '', '/dashboard')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(page).toHaveURL(/\/events$/)
  await signOut(page)
})

test('live API: registration, ticket reissue, invalidation, check-in replay, and logout', async ({ page }) => {
  await signIn(page, 'youth.one@example.test', 'Youth')
  await page.getByRole('link', { name: 'Events' }).click()
  const eventCard = page.locator('section').filter({
    has: page.getByRole('heading', { name: 'Community Coding Workshop', exact: true }),
  })
  const registrationPromise = page.waitForResponse((response) => /\/events\/demo-event-coding\/registrations$/.test(new URL(response.url()).pathname) && response.request().method() === 'POST')
  await eventCard.getByRole('button', { name: 'Register and get QR' }).click()
  const registrationResponse = await registrationPromise
  expect(registrationResponse.status()).toBe(201)
  const originalToken = (await registrationResponse.json()).data.ticketToken
  expect(originalToken).toBeTruthy()
  await expect(page.getByRole('img', { name: 'QR ticket for Community Coding Workshop' })).toBeVisible()

  const reissuePromise = page.waitForResponse((response) => response.url().includes('/ticket/reissue') && response.request().method() === 'POST')
  const passShelf = page.locator('section').filter({ has: page.getByRole('heading', { name: 'My event passes' }) })
  await passShelf.getByRole('button', { name: 'New QR', exact: true }).click()
  const reissueResponse = await reissuePromise
  expect(reissueResponse.status()).toBe(200)
  const replacementToken = (await reissueResponse.json()).data.ticketToken
  expect(replacementToken).not.toBe(originalToken)

  await signOut(page)
  await signIn(page, 'staff@example.test', 'Staff')
  await page.getByRole('link', { name: 'Attendance' }).click()
  await page.getByLabel('Event for this scan').selectOption('demo-event-coding')
  await page.getByLabel('Ticket value').fill(originalToken)
  await page.getByRole('button', { name: 'Confirm attendance' }).click()
  await expect(page.getByText('Ticket is invalid for this event')).toBeVisible()
  await page.getByLabel('Ticket value').fill(replacementToken)
  await page.getByRole('button', { name: 'Confirm attendance' }).click()
  await expect(page.getByText('Attendance confirmed. This ticket cannot be scanned again.')).toBeVisible()
  await page.getByLabel('Ticket value').fill(replacementToken)
  await page.getByRole('button', { name: 'Confirm attendance' }).click()
  await expect(page.getByText('This ticket has already been scanned')).toBeVisible()
  await signOut(page)
})

test('live API: assistance waitlist promotion after a staff rejection', async ({ page }) => {
  expect(await submitApplication(page, 'youth.one@example.test', 'Synthetic learning application from youth one.')).toMatch(/pending/)
  expect(await submitApplication(page, 'youth.two@example.test', 'Synthetic learning application from youth two.')).toMatch(/pending/)
  expect(await submitApplication(page, 'youth.three@example.test', 'Synthetic learning application from youth three.')).toMatch(/waitlisted/)

  await signIn(page, 'staff@example.test', 'Staff')
  await page.getByRole('link', { name: 'Education support' }).click()
  await expect(page.getByText('Taylor Fiction')).toBeVisible()
  await page.getByRole('button', { name: 'Reject' }).first().click()
  await expect(page.getByText('Application rejected. The oldest waitlisted application moved into review.')).toBeVisible()
  const application = page.locator('article').filter({ hasText: 'Taylor Fiction' })
  await expect(application.getByText(/pending/i)).toBeVisible()
  await signOut(page)
})
