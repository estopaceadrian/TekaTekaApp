import type { NewPin, SharedPin } from './types'

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string }
    return body.error ?? 'Could not save the pin.'
  } catch {
    return 'Could not save the pin.'
  }
}

export async function fetchPins(): Promise<SharedPin[]> {
  const response = await fetch('/api/pins')
  if (!response.ok) {
    throw new Error('Could not load pins.')
  }
  return (await response.json()) as SharedPin[]
}

export async function createPin(input: NewPin): Promise<SharedPin> {
  const response = await fetch('/api/pins', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    throw new Error(await readError(response))
  }
  return (await response.json()) as SharedPin
}
