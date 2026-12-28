export type UserBadge = {
  id: string
  label: string
  detail: string
}

export type BadgeProgress = UserBadge & {
  earned: boolean
  progress: number
  target: number | null
  hint: string
  group: string
  progressTitle: string
}

export type RewardsView = {
  points: number
  earnedCount: number
  totalCount: number
  badges: BadgeProgress[]
}

export type LeaderboardRow = {
  rank: number
  username: string
  score: number
  pins: number
  photos: number
  confirms: number
}

export type LeaderboardView = {
  weekBucket: string
  resetsAt: string
  entries: LeaderboardRow[]
}