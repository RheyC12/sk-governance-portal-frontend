import { test, expect } from '@playwright/test'

const password = 'Demo-Only-Change-Me-2026!'

test('live API: an actually expired JWT clears the browser session and returns to login', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email address').fill('admin@example.test')
  await page.getByLabel('Password').fill(password)
  const loginPromise = page.waitForResponse((response) => response.url().endsWith('/auth/login') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Sign in' }).click()
  const loginResponse = await loginPromise
  expect(loginResponse.status()).toBe(200)
  expect((await loginResponse.json()).expiresIn).toBe('5s')
  await expect(page.getByRole('heading', { name: 'Good morning' })).toBeVisible()

  await page.waitForTimeout(5_500)
  const expiredProfilePromise = page.waitForResponse((response) => response.url().endsWith('/me') && response.status() === 401)
  await page.getByRole('link', { name: 'My profile' }).click()
  const expiredProfile = await expiredProfilePromise
  expect((await expiredProfile.json()).error.code).toBe('INVALID_TOKEN')
  await expect(page.getByRole('heading', { name: 'Sign in to your portal' })).toBeVisible()
})
