import type { CreatedPin, NewPin, SharedPin } from './types'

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

async function send(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE}${path}`, { credentials: 'include', ...init })
  } catch {
    throw new Error('Could not reach the pins API. Start it with npm run dev.')
  }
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

export async function createPin(input: NewPin): Promise<CreatedPin> {
  const response = await send('/api/pins', {
    method: 'POST',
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
  uploadToken: string,
): Promise<SharedPin> {
  const response = await send(`/api/pins/${pinId}/image`, {
    method: 'POST',
    headers: {
      'Content-Type': image.type || 'application/octet-stream',
      'X-Pin-Upload-Token': uploadToken,
    },
    body: image,
  })
  if (!response.ok) {
    throw new Error(await readError(response, 'Could not save the pin image.'))
  }
  return withApiBase((await response.json()) as SharedPin)
}
