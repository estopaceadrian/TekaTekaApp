import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

function loadPlaywright() {
  try {
    return require('playwright')
  } catch {
    return require('/Users/adrianestopace/.npm/_npx/e41f203b7505f1fb/node_modules/playwright')
  }
}

const playwright = loadPlaywright()
const BASE = process.env.TEKATEKA_URL ?? 'http://127.0.0.1:5173'
const DAGUPAN = { latitude: 16.043, longitude: 120.333 }

const personas = [
  { name: 'grants-location', geo: DAGUPAN, deny: false },
  { name: 'denies-location', geo: null, deny: true },
  { name: 'in-app-browser', geo: DAGUPAN, deny: false, userAgent: 'Mozilla/5.0 Instagram 300.0.0.0' },
]

async function runPersona(browser, persona) {
  const context = await browser.newContext({
    geolocation: persona.geo ?? undefined,
    permissions: persona.deny ? [] : ['geolocation'],
    userAgent: persona.userAgent,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await page.goto(`${BASE}/?simulated=1`, { waitUntil: 'domcontentloaded' })
  const landingLogin = page.getByRole('heading', { name: /^log in$/i })
  if (await landingLogin.isVisible().catch(() => false)) {
    const stamp = `${Date.now()}`.slice(-6)
    await page.getByLabel(/username/i).fill(`p${persona.name.slice(0, 4)}${stamp}`.replace(/[^a-z0-9]/gi, '').slice(0, 20))
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /need an account/i }).click()
    await page.getByRole('button', { name: /^register$/i }).click()
    await page.waitForTimeout(800)
  }
  if (persona.deny) {
    await context.clearPermissions()
  } else {
    const button = page.getByRole('button', { name: /use my location|waiting for location/i })
    if (await button.isVisible().catch(() => false)) {
      await button.first().click({ timeout: 4000 }).catch(() => {})
    }
  }
  await page.waitForTimeout(2000)
  const body = await page.locator('body').innerText()
  const stopped = /location is off|allow your location|finding your location/i.test(body)
    ? 'location gate'
    : /still accurate|add pin/i.test(body)
      ? 'map'
      : 'unknown'
  await context.close()
  return { persona: persona.name, stopped, excerpt: body.slice(0, 180).replace(/\s+/g, ' ') }
}

async function run() {
  const browser = await playwright.chromium.launch({ headless: true })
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
