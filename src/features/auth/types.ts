import type { UserBadge } from '../gamification/types'

export type PublicUser = {
  id: string
  username: string
  isAdmin: boolean
  points: number
  badges: UserBadge[]
}