import type { UserBadge } from '../gamification'

export type PublicUser = {
  id: string
  username: string
  isAdmin: boolean
  points: number
  badges: UserBadge[]
}