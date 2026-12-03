import { test, expect } from '@playwright/test'
import QRCode from 'qrcode'
import path from 'node:path'

const password = 'Demo-Only-Change-Me-2026!'
const event = { id: 'demo-event-coding', title: 'Community Coding Workshop', description: 'A fictional beginner workshop for the demo.', startsAt: '2027-02-05T10:00:00.000Z', capacity: 12, registered: 4 }

test.beforeEach(async ({ page }) => {
  const qr = await QRCode.toDataURL('synthetic-ticket-token-original')
  const reissuedQr = await QRCode.toDataURL('synthetic-ticket-token-reissued')
  let currentUser = null
  let registrations = []
  let applications = [{ id: 'app-1', programId: 'program-1', status: 'PENDING', statement: 'I would like support for my fictional learning plan.', createdAt: '2026-12-01T08:00:00.000Z', program: { id: 'program-1', name: 'Demo Education Grant' }, youth: { firstName: 'Alex', lastName: 'Demo', reference: 'YTH-DEMO-001' }, reviewerNote: null }]
  let checkedIn = false
  await page.route('http://localhost:4000/api/**', async (route) => {
    const req = route.request(); const url = new URL(req.url()); const pathName = url.pathname.replace('/api', ''); const method = req.method()
    let status = 200; let body
    if (method === 'POST' && pathName === '/auth/login') {
      const payload = req.postDataJSON(); const roles = { 'admin@example.test': 'ADMIN', 'staff@example.test': 'STAFF', 'youth.one@example.test': 'YOUTH' }; const role = roles[payload.email] || 'YOUTH'
      currentUser = { id: `user-${role.toLowerCase()}`, email: payload.email, displayName: role === 'YOUTH' ? 'Alex Demo' : role === 'STAFF' ? 'Demo Staff' : 'Demo Administrator', role }
      body = { token: 'synthetic-browser-test-token', expiresIn: '1h', user: currentUser }
    } else if (method === 'GET' && pathName === '/dashboard') {
      body = { data: { youthCount: 42, eventCount: 6, registrationCount: 31, applicationsByStatus: { PENDING: 4, APPROVED: 8, WAITLISTED: 2, REJECTED: 1 }, recentEvents: [{ ...event, registrations: 4 }, { id: 'event-2', title: 'Youth Leadership Lab', startsAt: '2027-02-10T10:00:00.000Z', registrations: 8 }] } }
    } else if (method === 'GET' && pathName === '/me') {
      body = currentUser ? { data: { ...currentUser, youth: currentUser.role === 'YOUTH' ? { id: 'youth-1', reference: 'YTH-DEMO-001' } : null } } : { error: { code: 'INVALID_TOKEN', message: 'The authentication token is invalid or expired' } }; if (!currentUser) status = 401
    } else if (method === 'GET' && pathName === '/youth') {
      const people = [{ id: 'y1', firstName: 'Alex', lastName: 'Demo', reference: 'YTH-DEMO-001', age: 19, barangay: 'North Sample', createdAt: '2026-11-20T08:00:00.000Z' }, { id: 'y2', firstName: 'Jordan', lastName: 'Example', reference: 'YTH-DEMO-002', age: 22, barangay: 'Central Sample', createdAt: '2026-11-21T08:00:00.000Z' }].filter((person) => !url.searchParams.get('search') || Object.values(person).some((value) => String(value).toLowerCase().includes(url.searchParams.get('search').toLowerCase())))
      body = { data: people, pagination: { page: Number(url.searchParams.get('page') || 1), pageSize: 10, total: people.length, totalPages: 1 } }
    } else if (method === 'GET' && pathName === '/events') {
      body = { data: url.searchParams.get('status') === 'past' ? [{ ...event, id: 'past-event', title: 'Completed Demo Workshop', startsAt: '2026-01-10T10:00:00.000Z' }] : [{ ...event }] }
    } else if (method === 'POST' && pathName === '/events') {
      body = { data: { ...req.postDataJSON(), id: 'new-event', registered: 0 } }; status = 201
    } else if (method === 'GET' && pathName === '/me/registrations') {
      body = { data: registrations }
    } else if (method === 'POST' && /^\/events\/[^/]+\/registrations$/.test(pathName)) {
      registrations = [{ id: 'reg-1', eventId: event.id, event: { id: event.id, title: event.title, startsAt: event.startsAt }, createdAt: '2026-12-02T08:00:00.000Z', checkedInAt: null }]
      body = { data: { id: 'reg-1', eventId: event.id, ticketToken: 'synthetic-ticket-token-original', qrDataUrl: qr } }; status = 201
    } else if (method === 'POST' && /\/ticket\/reissue$/.test(pathName)) {
      body = { data: { id: 'reg-1', eventId: event.id, ticketToken: 'synthetic-ticket-token-reissued', qrDataUrl: reissuedQr } }
    } else if (method === 'POST' && /^\/events\/[^/]+\/attendance$/.test(pathName)) {
      if (checkedIn) { status = 409; body = { error: { code: 'TICKET_ALREADY_USED', message: 'This ticket has already been scanned' } } } else { checkedIn = true; body = { data: { checkedIn: true } } }
    } else if (method === 'GET' && pathName === '/assistance/programs') {
      body = { data: [{ id: 'program-1', name: 'Demo Education Grant', capacity: 2, usedSlots: 1, open: true }] }
    } else if (method === 'GET' && pathName === '/assistance/applications') {
      body = { data: applications }
    } else if (method === 'POST' && /\/applications$/.test(pathName)) {
      const application = { ...applications[0], id: 'app-youth', statement: req.postDataJSON().statement, status: 'PENDING' }; applications = [...applications, application]; body = { data: application }; status = 201
    } else if (method === 'PATCH' && /\/review$/.test(pathName)) {
      const payload = req.postDataJSON(); applications = applications.map((item) => item.id === 'app-1' ? { ...item, status: payload.decision, reviewerNote: payload.reviewerNote } : item); body = { data: applications[0] }
    } else {
      status = 404; body = { error: { code: 'ROUTE_NOT_FOUND', message: `No test API route for ${method} ${pathName}` } }
    }
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
  })
})

async function signIn(page, email = 'admin@example.test') {
  await page.goto('/login')
  if (email === 'staff@example.test') await page.getByRole('button', { name: 'Staff', exact: true }).click()
  if (email === 'youth.one@example.test') await page.getByRole('button', { name: 'Youth', exact: true }).click()
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

test('admin views API aggregates, searches registry, creates event, scans attendance, and reviews assistance', async ({ page }) => {
  await signIn(page)
  await expect(page.getByText('Good morning')).toBeVisible()
  await expect(page.getByText('42', { exact: true })).toBeVisible()
  await expect(page.locator('.recharts-bar-rectangle')).toHaveCount(2)
  await expect(page.locator('.recharts-sector')).toHaveCount(4)
  if (process.env.SAVE_SCREENSHOTS === '1') await page.screenshot({ path: path.resolve('docs/screenshots/admin-dashboard.png'), fullPage: true })

  await page.getByRole('link', { name: 'Youth registry' }).click()
  await expect(page.getByText('Alex Demo')).toBeVisible()
  await page.getByRole('textbox', { name: 'Search youth' }).fill('YTH-DEMO-002')
  await expect(page.getByText('Jordan Example')).toBeVisible()

  await page.getByRole('link', { name: 'Events' }).click()
  await page.getByRole('button', { name: 'Create event' }).click()
  await page.getByLabel('Event title').fill('Synthetic Design Jam')
  await page.getByLabel('Capacity').fill('10')
  await page.getByLabel('Description').fill('A fictional workshop for browser verification.')
  await page.getByLabel('Start date and time').fill('2027-05-10T10:00')
  await page.getByRole('button', { name: 'Create event', exact: true }).last().click()

  await page.getByRole('link', { name: 'Attendance' }).click()
  await page.getByLabel('Ticket value').fill('synthetic-ticket-token-original')
  await page.getByRole('button', { name: 'Confirm attendance' }).click()
  await expect(page.getByText(/Attendance confirmed/)).toBeVisible()

  await page.getByRole('link', { name: 'Education support' }).click()
  await expect(page.getByText('Alex Demo · YTH-DEMO-001')).toBeVisible()
  await page.getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByText('Application approved.')).toBeVisible()
})

test('youth registers, displays/reissues a QR ticket, and submits assistance', async ({ page }) => {
  await signIn(page, 'youth.one@example.test')
  await expect(page.getByRole('heading', { name: 'Community events' })).toBeVisible()
  await page.getByRole('button', { name: 'Register and get QR' }).click()
  await expect(page.getByRole('img', { name: 'QR ticket for Community Coding Workshop' })).toBeVisible()
  await expect(page.getByText(/You’re registered/)).toBeVisible()
  if (process.env.SAVE_SCREENSHOTS === '1') await page.screenshot({ path: path.resolve('docs/screenshots/youth-event-ticket.png'), fullPage: true })

  await page.getByRole('link', { name: 'Education support' }).click()
  await page.getByLabel('Why are you applying?').fill('This is a synthetic statement for browser workflow verification.')
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByText('Application submitted: pending.')).toBeVisible()

  await page.getByRole('link', { name: 'Events' }).click()
  await page.getByRole('button', { name: 'Recover', exact: true }).click()
  await expect(page.getByText(/previous QR is invalid now/)).toBeVisible()
})

test('logout returns to login without browser storage', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'My profile' }).click()
  await expect(page.getByRole('heading', { name: 'My profile' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).last().click()
  await expect(page.getByRole('heading', { name: 'Sign in to your portal' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)

  await signIn(page)
  await page.route('http://localhost:4000/api/me', (route) => route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INVALID_TOKEN', message: 'The authentication token is invalid or expired' } }) }))
  await page.getByRole('link', { name: 'My profile' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in to your portal' })).toBeVisible()
})
