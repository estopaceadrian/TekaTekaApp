const API = process.env.TEKATEKA_API ?? 'http://127.0.0.1:8787'
const DAGUPAN = { lat: 16.043, lng: 120.333 }

function cookieFrom(response) {
  const cookies = typeof response.headers.getSetCookie === 'function'
    ? response.headers.getSetCookie()
    : []
  return cookies.map((cookie) => cookie.split(';')[0]).join('; ')
}

async function post(path, body, cookie) {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  return { response, data, cookie: cookieFrom(response) || cookie }
}

async function ensureAccount(username, password) {
  const registered = await post('/api/auth/register', { username, password })
  if (registered.response.ok) return registered.cookie
  const loggedIn = await post('/api/auth/login', { username, password })
  if (!loggedIn.response.ok) {
    throw new Error(`Could not sign in ${username}: ${loggedIn.data.error ?? loggedIn.response.status}`)
  }
  return loggedIn.cookie
}

async function nearbyPins() {
  const url = `${API}/api/pins?lat=${DAGUPAN.lat}&lng=${DAGUPAN.lng}&radiusKm=20`
  const response = await fetch(url)
  const data = await response.json()
  return Array.isArray(data) ? data : []
}

async function run() {
  await ensureAccount('demo', 'password123')
  const hostCookie = await ensureAccount('pinhost', 'password123')
  const pins = await nearbyPins()
  const hostPin = pins.find((pin) => pin.authorUsername === 'pinhost' || pin.title === 'Dagupan check pin')
  if (!hostPin) {
    const created = await post(
      '/api/pins',
      {
        category: 'other',
        title: 'Dagupan check pin',
        details: 'Seed pin for the activation and confirm checks.',
        lat: DAGUPAN.lat,
        lng: DAGUPAN.lng,
      },
      hostCookie,
    )
    if (!created.response.ok && created.response.status !== 409) {
      throw new Error(`Could not seed the Dagupan pin: ${created.data.error ?? created.response.status}`)
    }
  }
  console.log(JSON.stringify({ seeded: true, demo: true, pinhost: true }, null, 2))
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
