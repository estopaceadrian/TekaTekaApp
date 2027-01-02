import { chromium } from 'playwright'

const BASE = process.env.TEKATEKA_URL ?? 'http://127.0.0.1:5173'
const API = process.env.TEKATEKA_API ?? 'http://127.0.0.1:8787'
const DAGUPAN = { latitude: 16.043, longitude: 120.333 }

async function waitForEntry(page) {
  await page.locator('input[name="username"], .leaflet-container, .location-gate').first().waitFor({
    timeout: 15000,
  })
}

async function signInOrRegister(page) {
  const username = page.locator('input[name="username"]')
  if (!(await username.isVisible().catch(() => false))) {
    const loginConfirm = page.getByRole('button', { name: 'Log in to confirm' })
    if (await loginConfirm.isVisible().catch(() => false)) {
      await loginConfirm.click()
    } else {
      const headerLogin = page.getByRole('button', { name: 'Log in' }).first()
      if (await headerLogin.isVisible().catch(() => false)) await headerLogin.click()
    }
  }
  if (!(await username.isVisible().catch(() => false))) return
  const stamp = Date.now().toString().slice(-8)
  await page.getByRole('tab', { name: 'Create account' }).click()
  await username.fill(`sim${stamp}`)
  await page.locator('input[name="password"]').fill('password123')
  await page.getByRole('button', { name: 'Register' }).click()
  await page.locator('.login-dialog').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {})
}

async function grantLocation(page) {
  const useLocation = page.getByRole('button', { name: /use my location|waiting for location/i })
  if (await useLocation.isVisible().catch(() => false)) {
    await useLocation.first().click({ timeout: 4000 }).catch(() => {})
  }
  await page.locator('.leaflet-container').waitFor({ timeout: 20000 })
}

async function openPin(page) {
  const row = page.locator('[data-feed-kind="pin"]').first()
  if (await row.count()) {
    await row.click({ timeout: 5000 })
    return
  }
  const pin = page.locator('.leaflet-marker-icon.map-pin').first()
  if (await pin.count()) {
    await pin.click({ timeout: 5000 })
  }
}

async function waitForConfirmBar(page) {
  await page.locator('.pin-confirm-bar').waitFor({ timeout: 8000 }).catch(() => {})
  await page.waitForFunction(() => {
    const button = document.querySelector('.pin-confirm-bar button.pin-confirm-action')
    if (!(button instanceof HTMLButtonElement)) return false
    const label = button.textContent ?? ''
    return (
      label.includes('Confirmed this week') ||
      label.includes('Still accurate') ||
      label.includes('Log in to confirm')
    )
  }, { timeout: 8000 }).catch(() => {})
  await page.waitForTimeout(300)
}

async function confirmIfPossible(page) {
  await waitForConfirmBar(page)
  const confirm = page.locator('.pin-confirm-bar').getByRole('button', { name: 'Still accurate' })
  if (!(await confirm.isVisible().catch(() => false))) return false
  if (!(await confirm.isEnabled().catch(() => false))) return false
  await confirm.click()
  await page.locator('.pin-confirm-bar').getByRole('button', { name: /Confirmed this week|Still accurate/ }).waitFor({ timeout: 8000 }).catch(() => {})
  return true
}

async function run() {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    geolocation: DAGUPAN,
    permissions: ['geolocation'],
    viewport: { width: 1280, height: 800 },
  })
  const page = await context.newPage()
  await page.goto(`${BASE}/?simulated=1`, { waitUntil: 'domcontentloaded' })
  await waitForEntry(page)
  await grantLocation(page)
  await page.getByRole('heading', { name: /Around /i }).first().waitFor({ timeout: 10000 }).catch(() => {})
  const confirmations = page.waitForResponse(
    (response) => response.url().includes('/confirmations') && response.ok(),
    { timeout: 8000 },
  ).catch(() => null)
  await openPin(page)
  await confirmations
  await signInOrRegister(page)
  const confirmed = await confirmIfPossible(page)

  const funnel = await fetch(`${API}/api/funnel?includeSimulated=1`).then((res) =>
    res.json(),
  )
  const opened = Array.isArray(funnel?.steps)
    ? funnel.steps.some((step) => step.name === 'map_opened' && step.visitors > 0)
    : false
  console.log(JSON.stringify({ step: 'activation', confirmed, funnel }, null, 2))
  await browser.close()
  if (!opened) {
    throw new Error('Activation funnel did not record map_opened.')
  }
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
