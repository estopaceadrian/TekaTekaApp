import { isPinCategory } from '../../../shared/pins/categories.ts'
import { isEnforcementText } from '../../../shared/pins/moderation.ts'
import type { NewPin } from './types.ts'

const MAX_TITLE = 80
const MAX_DETAILS = 500

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function isEnforcementReport(title: string, details: string): boolean {
  return isEnforcementText(title, details)
}

export function isBlockedSocialText(text: string): boolean {
  return isEnforcementText(text)
}

export function parseNewPin(raw: string): NewPin | string {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw) as unknown
  } catch {
    return 'Pin details must be valid JSON.'
  }

  if (!parsed || typeof parsed !== 'object') {
    return 'Pin details are missing.'
  }

  const input = parsed as Record<string, unknown>
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  const details = typeof input.details === 'string' ? input.details.trim() : ''

  if (!title) return 'Add a title for the pin.'
  if (title.length > MAX_TITLE) return 'Keep the title under 80 characters.'
  if (!details) return 'Add details for the pin.'
  if (details.length > MAX_DETAILS) return 'Keep the details under 500 characters.'
  const category = typeof input.category === 'string' ? input.category : ''
  if (!isPinCategory(category)) {
    return 'Choose a category.'
  }
  if (!isFiniteNumber(input.lat) || !isFiniteNumber(input.lng)) {
    return 'Place the pin on the map first.'
  }
  if (input.lat < 3.8 || input.lat > 21.7 || input.lng < 114 || input.lng > 127.2) {
    return 'Place the pin inside the Philippines map.'
  }

  return {
    category,
    title,
    details,
    lat: input.lat,
    lng: input.lng,
  }
}
