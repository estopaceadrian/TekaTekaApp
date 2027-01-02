import { chromium } from 'playwright'

const BASE = process.env.TEKATEKA_URL ?? 'http://127.0.0.1:5173'
const DAGUPAN = { latitude: 16.043, longitude: 120.333 }

const personas = [
  { name: 'grants-location', geo: DAGUPAN, deny: false, action: 'map' },
  { name: 'denies-location', geo: null, deny: true, action: 'gate' },
  {
    name: 'in-app-browser',
    geo: null,
    deny: true,
    action: 'in-app',
    userAgent: 'Mozilla/5.0 Instagram 300.0.0.0',
  },
  { name: 'signed-in-confirm', geo: DAGUPAN, deny: false, action: 'confirm', login: true },
  { name: 'signed-in-add', geo: DAGUPAN, deny: false, action: 'add', login: true },
]

async function enterAccount(page, persona) {
  if (!persona.login && persona.action !== 'add' && persona.action !== 'confirm') return
  const username = page.locator('input[name="username"]')
  if (!(await username.isVisible().catch(() => false))) {
    const headerLogin = page.getByRole('button', { name: 'Log in' }).first()
    if (await headerLogin.isVisible().catch(() => false)) await headerLogin.click()
  }
  if (!(await username.isVisible().catch(() => false))) return
  if (persona.login) {
    await username.fill('demo')
    await page.locator('input[name="password"]').fill('password123')
    await page.locator('form').getByRole('button', { name: 'Log in' }).click()
    await page.locator('.login-dialog').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {})
    return
  }
  const stamp = `${Date.now()}`.slice(-6)
  await page.getByRole('tab', { name: 'Create account' }).click()
  await username.fill(`p${persona.name.slice(0, 4)}${stamp}`.replace(/[^a-z0-9]/gi, '').slice(0, 20))
  await page.locator('input[name="password"]').fill('password123')
  await page.getByRole('button', { name: 'Register' }).click()
  await page.locator('.login-dialog').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {})
}

async function requestLocation(page, persona) {
  if (persona.deny) return
  const button = page.getByRole('button', { name: /use my location|waiting for location/i })
  if (await button.isVisible().catch(() => false)) {
    await button.first().click({ timeout: 4000 }).catch(() => {})
  }
}

async function waitForPins(page) {
  await page.locator('[data-feed-kind="pin"]').first().waitFor({ timeout: 8000 })
}

async function confirmPin(page) {
  await waitForPins(page)
  const count = await page.locator('[data-feed-kind="pin"]').count()
  for (let index = 0; index < count; index += 1) {
    await waitForPins(page)
    const confirmations = page.waitForResponse(
      (response) => response.url().includes('/confirmations') && response.ok(),
      { timeout: 8000 },
    ).catch(() => null)
    await page.locator('[data-feed-kind="pin"]').nth(index).click()
    await confirmations
    await page.locator('.pin-confirm-bar').waitFor({ timeout: 8000 }).catch(() => {})
    await page.waitForFunction(() => {
      const button = document.querySelector('.pin-confirm-bar button.pin-confirm-action')
      if (!(button instanceof HTMLButtonElement)) return false
      const label = button.textContent ?? ''
      return label.includes('Confirmed this week') || label.includes('Still accurate')
    }, { timeout: 8000 }).catch(() => {})
    await page.waitForTimeout(300)
    const confirm = page.locator('.pin-confirm-bar').getByRole('button', { name: 'Still accurate' })
    if ((await confirm.isVisible().catch(() => false)) && (await confirm.isEnabled().catch(() => false))) {
      await confirm.click()
      await page.waitForTimeout(800)
      return 'confirmed'
    }
    await page.getByRole('button', { name: 'Close pin and return to the list' }).click().catch(() => {})
  }
  return 'map'
}

async function addPin(page) {
  const spots = [
    { x: 70, y: 250 },
    { x: 300, y: 280 },
    { x: 80, y: 520 },
    { x: 290, y: 560 },
    { x: 180, y: 400 },
  ]
  await page.locator('.leaflet-container').waitFor({ timeout: 15000 })
  const zoomOut = page.locator('.leaflet-control-zoom-out')
  for (let step = 0; step < 3; step += 1) {
    if (await zoomOut.isVisible().catch(() => false)) await zoomOut.click()
  }
  await page.getByRole('button', { name: 'Add pin' }).first().click()
  await page.locator('.map-add-hint').waitFor({ timeout: 5000 })
  for (const position of spots) {
    await page.locator('.leaflet-container').click({ position })
    const title = page.getByLabel('Title')
    const opened = await title.waitFor({ timeout: 4000 }).then(() => true).catch(() => false)
    if (!opened) continue
    const stamp = Date.now().toString().slice(-6)
    const pinTitle = `E2E stall ${stamp}`
    await page.getByLabel('Category').selectOption({ label: 'Other' })
    await title.fill(pinTitle)
    await page.getByLabel('Details').fill('Simulated pin for the activation check.')
    const save = page.getByRole('button', { name: /Save pin/ })
    if (await save.isEnabled().catch(() => false)) {
      await save.scrollIntoViewIfNeeded()
      await save.click()
      await page.getByText(pinTitle).first().waitFor({ timeout: 8000 })
      return 'saved'
    }
    await page.getByRole('button', { name: 'Cancel' }).click()
    await page.getByRole('button', { name: 'Add pin' }).first().click()
    await page.locator('.map-add-hint').waitFor({ timeout: 5000 })
  }
  throw new Error('Could not place a pin away from existing pins.')
}

async function runPersona(browser, persona) {
  const context = await browser.newContext({
    geolocation: persona.geo ?? undefined,
    permissions: persona.deny ? [] : ['geolocation'],
    userAgent: persona.userAgent,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await page.goto(`${BASE}/?simulated=1`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="username"], .leaflet-container, .location-gate').first().waitFor({
    timeout: 15000,
  })
  await page.locator('.leaflet-container, .location-gate').first().waitFor({ timeout: 15000 }).catch(() => {})
  if (persona.deny) {
    const button = page.getByRole('button', { name: /use my location|waiting for location/i })
    if (await button.isVisible().catch(() => false)) {
      await button.first().click({ timeout: 4000 }).catch(() => {})
      await page.waitForTimeout(1200)
    }
  } else {
    await requestLocation(page, persona)
    try {
      await page.locator('.leaflet-container').waitFor({ timeout: 15000 })
    } catch {
      const excerpt = (await page.locator('body').innerText()).slice(0, 240).replace(/\s+/g, ' ')
      throw new Error(`${persona.name} did not open the map: ${excerpt}`)
    }
    await enterAccount(page, persona)
  }

  let stopped = 'unknown'
  if (persona.action === 'confirm') stopped = await confirmPin(page)
  else if (persona.action === 'add') stopped = await addPin(page)
  else {
    const body = await page.locator('body').innerText()
    if (persona.action === 'in-app' && /Instagram in-app browsers often block location/i.test(body)) {
      stopped = 'in-app'
    } else if (/location is off|allow your location|finding your location/i.test(body)) {
      stopped = 'location gate'
    } else if (/still accurate|add pin/i.test(body)) {
      stopped = 'map'
    }
  }

  const excerpt = (await page.locator('body').innerText()).slice(0, 180).replace(/\s+/g, ' ')
  await context.close()
  return { persona: persona.name, stopped, excerpt }
}

async function run() {
  const browser = await chromium.launch({ headless: true })
  const reports = []
  for (const persona of personas) {
    reports.push(await runPersona(browser, persona))
  }
  await browser.close()
  console.log(JSON.stringify({ simulated: true, reports }, null, 2))
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
