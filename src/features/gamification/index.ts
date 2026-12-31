export { BadgeUnlock } from './BadgeUnlock'
export { PlayerHud } from './PlayerHud'
export { newBadgeLabels, newBadges } from './badgeDiff'
export { UserBadgeStrip } from './UserBadgeStrip'
export { fetchRewards } from './api'
export type { RewardsView, UserBadge } from './types'

export function loadWeekPage() {
  return import('./WeekPage').then((module) => ({ default: module.WeekPage }))
}

export function loadRewardsPanel() {
  return import('./RewardsPanel').then((module) => ({ default: module.RewardsPanel }))
}
