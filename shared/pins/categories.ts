export const PIN_CATEGORIES = ['market', 'food', 'parking', 'repair', 'other'] as const

export type PinCategory = (typeof PIN_CATEGORIES)[number]

export function isPinCategory(value: string): value is PinCategory {
  return (PIN_CATEGORIES as readonly string[]).includes(value)
}