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

async function run() {
  const browser = await playwright.chromium.launch({ headless: true })
  const context = await browser.newContext({
    geolocation: DAGUPAN,
    permissions: ['geolocation'],
    viewport: { width: 1280, height: 800 },
  })
  const page = await context.newPage()
  await page.goto(`${BASE}/?simulated=1`, { waitUntil: 'domcontentloaded' })

  const landingLogin = page.getByRole('heading', { name: /^log in$/i })
  if (await landingLogin.isVisible().catch(() => false)) {
    const stamp = Date.now().toString().slice(-8)
    await page.getByLabel(/username/i).fill(`sim${stamp}`)
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /need an account/i }).click()
    await page.getByRole('button', { name: /^register$/i }).click()
    await page.getByRole('button', { name: /use my location|waiting for location/i }).waitFor({ timeout: 10000 })
  }

  const useLocation = page.getByRole('button', { name: /use my location|waiting for location/i })
  if (await useLocation.isVisible().catch(() => false)) {
    await useLocation.first().click({ timeout: 4000 }).catch(() => {})
  }

  await page.locator('.map-panel, .leaflet-container').first().waitFor({ timeout: 20000 })
  await page.waitForTimeout(1500)

  const pin = page.locator('.leaflet-marker-icon').first()
  if (await pin.count()) {
    await pin.click({ timeout: 5000 }).catch(() => {})
  }

  const funnel = await fetch('http://127.0.0.1:8787/api/funnel?includeSimulated=1').then((res) =>
    res.json(),
  )
  console.log(JSON.stringify({ step: 'activation', funnel }, null, 2))
  await browser.close()
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
