import { apiFetch, newRequestKey } from '../../lib/http'
import type { CreatedPin, NewPin, PinChangelogEntry, SharedPin } from './types'

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

async function readError(response: Response, fallback: string): Promise<string> {
  if (response.status === 502 || response.status === 504) {
    return 'The pins API is not running. Start it with npm run dev.'
  }
  try {
    const body = (await response.json()) as { error?: string }
    return body.error ?? fallback
  } catch {
    return fallback
  }
}

async function send(path: string, init?: Parameters<typeof apiFetch>[1]): Promise<Response> {
  return apiFetch(path, init)
}

function withApiBase<T extends SharedPin>(pin: T): T {
  if (!pin.imageUrl || pin.imageUrl.startsWith('http')) return pin
  return { ...pin, imageUrl: `${API_BASE}${pin.imageUrl}` }
}

export async function fetchPins(area: {
  lat: number
  lng: number
  radiusKm: number
}): Promise<SharedPin[]> {
  const params = new URLSearchParams({
    lat: String(area.lat),
    lng: String(area.lng),
    radiusKm: String(area.radiusKm),
  })
  const response = await send(`/api/pins?${params}`)
  if (!response.ok) {
    throw new Error('Could not load pins.')
  }
  const pins = (await response.json()) as SharedPin[]
  return pins.map(withApiBase)
}

export async function fetchPinChangelog(area: {
  lat: number
  lng: number
  radiusKm: number
}): Promise<PinChangelogEntry[]> {
  const params = new URLSearchParams({
    lat: String(area.lat),
    lng: String(area.lng),
    radiusKm: String(area.radiusKm),
  })
  const response = await send(`/api/pin-changelog?${params}`)
  if (!response.ok) {
    throw new Error('Could not load the changelog.')
  }
  return (await response.json()) as PinChangelogEntry[]
}

export async function createPin(input: NewPin): Promise<CreatedPin> {
  const response = await send('/api/pins', {
    method: 'POST',
    idempotencyKey: newRequestKey(),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    throw new Error(await readError(response, 'Could not save the pin.'))
  }
  return withApiBase((await response.json()) as CreatedPin)
}

export async function uploadPinImage(
  pinId: string,
  image: File,
  uploadToken?: string,
): Promise<SharedPin & { points?: number; pointsEarned?: number }> {
  const headers: Record<string, string> = {
    'Content-Type': image.type || 'application/octet-stream',
  }
  if (uploadToken) headers['X-Pin-Upload-Token'] = uploadToken
  const response = await send(`/api/pins/${pinId}/image`, {
    method: 'POST',
    idempotencyKey: newRequestKey(),
    headers,
    body: image,
  })
  if (!response.ok) {
    throw new Error(await readError(response, 'Could not save the pin image.'))
  }
  return withApiBase(
    (await response.json()) as SharedPin & { points?: number; pointsEarned?: number },
  )
}

export async function updatePinDetails(
  pinId: string,
  details: string,
  coords: { lat: number; lng: number },
): Promise<SharedPin> {
  const response = await send(`/api/pins/${pinId}/details`, {
    method: 'POST',
    idempotencyKey: newRequestKey(),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ details, lat: coords.lat, lng: coords.lng }),
  })
  if (!response.ok) {
    throw new Error(await readError(response, 'Could not update the pin.'))
  }
  return withApiBase((await response.json()) as SharedPin)
}
