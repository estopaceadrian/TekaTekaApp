import type { UserBadge } from './types'

export function newBadgeLabels(before: UserBadge[], after: UserBadge[]): string[] {
  const known = new Set(before.map((badge) => badge.id))
  return after.filter((badge) => !known.has(badge.id)).map((badge) => badge.label)
}

export function newBadges(before: UserBadge[], after: UserBadge[]): UserBadge[] {
  const known = new Set(before.map((badge) => badge.id))
  return after.filter((badge) => !known.has(badge.id))
}
