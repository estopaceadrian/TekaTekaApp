import type { PinCategory } from '../../../shared/pins/categories'

const LABELS: Record<PinCategory, string> = {
  market: 'Market',
  food: 'Food',
  parking: 'Parking',
  repair: 'Repair',
  other: 'Other',
}

export function formatPinCategory(category: string): string {
  return LABELS[category as PinCategory] ?? category
}