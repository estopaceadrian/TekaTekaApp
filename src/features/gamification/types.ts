export type UserBadge = {
  id: string
  label: string
  detail: string
  emoji: string
}

export type LeaderboardRow = {
  rank: number
  username: string
  score: number
  pins: number
  confirms: number
}

export type LeaderboardView = {
  weekBucket: string
  resetsAt: string
  entries: LeaderboardRow[]
}