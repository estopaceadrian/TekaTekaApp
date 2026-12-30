export const ANALYTICS_EVENTS = {
  location_prompt_shown: ['status'],
  location_granted: [],
  location_denied: ['reason'],
  map_opened: [],
  pin_opened: ['own_pin'],
  login_opened: [],
  signed_up: [],
  logged_in: [],
  pin_confirmed: ['nearby'],
  pin_saved: ['has_photo'],
  pin_updated: [],
  pin_voted: ['value'],
  confirm_question_shown: [],
  confirm_question_answered: ['answer'],
  client_error: ['message', 'route'],
  server_error: ['message', 'route', 'status'],
} as const

export type AnalyticsEventName = keyof typeof ANALYTICS_EVENTS

export const FUNNEL_STEPS = [
  'signed_up',
  'location_prompt_shown',
  'location_granted',
  'map_opened',
  'pin_opened',
  'pin_confirmed',
  'pin_saved',
] as const

export type AnalyticsEnvironment = 'dev' | 'prod'

export type AnalyticsPayload = {
  name: AnalyticsEventName
  visitorId: string
  userId?: string | null
  properties?: Record<string, string | number | boolean | null>
  environment: AnalyticsEnvironment
  simulated: boolean
}

const BLOCKED_PROPERTY_KEYS = new Set([
  'lat',
  'lng',
  'latitude',
  'longitude',
  'coords',
  'coordinates',
])

export function isAnalyticsEventName(value: string): value is AnalyticsEventName {
  return value in ANALYTICS_EVENTS
}

export function sanitizeProperties(
  name: AnalyticsEventName,
  properties: Record<string, unknown> | undefined,
): Record<string, string | number | boolean | null> {
  const allowed = new Set<string>(ANALYTICS_EVENTS[name])
  const next: Record<string, string | number | boolean | null> = {}
  if (!properties) return next

  for (const [key, value] of Object.entries(properties)) {
    if (BLOCKED_PROPERTY_KEYS.has(key.toLowerCase())) continue
    if (!allowed.has(key)) continue
    if (
      value == null ||
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
    ) {
      next[key] = value ?? null
    }
  }
  return next
}
