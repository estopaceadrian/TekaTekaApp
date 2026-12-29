import type { BadgeProgress, RewardsView } from './types'

export function nextLockedBadge(rewards: RewardsView | null): BadgeProgress | null {
  if (!rewards) return null
  return rewards.badges.find((badge) => !badge.earned) ?? null
}
