import { test, expect } from '@playwright/test'

const BASE = process.env['PLAYWRIGHT_BASE_URL'] ?? 'http://localhost:5173'

test('dashboard loads and shows room code', async ({ page }) => {
  await page.goto(BASE)
  await expect(page.locator('h1')).toContainText('Phantom Limb')
  // Room code is 6 uppercase alphanumeric chars
  const code = page.locator('#room-code')
  await expect(code).toBeVisible()
  const text = await code.textContent()
  expect(text).toMatch(/^[A-Z0-9]{6}$/)
})

test('QR image renders', async ({ page }) => {
  await page.goto(BASE)
  const qr = page.locator('#qr-img')
  await expect(qr).toBeVisible()
  // src should be a data URL after QR generation
  await expect(qr).toHaveAttribute('src', /^data:image\/png/)
})

test('node page loads', async ({ page }) => {
  await page.goto(`${BASE}/node`)
  await expect(page.locator('h1')).toContainText('Node')
})

test('playground page loads', async ({ page }) => {
  await page.goto(`${BASE}/playground`)
  await expect(page.locator('h1')).toContainText('Playground')
})
