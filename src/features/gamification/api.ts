import { apiFetch } from '../../lib/http'
import type { LeaderboardView, RewardsView } from './types'

export async function fetchLeaderboard(): Promise<LeaderboardView> {
  const response = await apiFetch('/api/leaderboard')
  if (!response.ok) throw new Error('Could not load leaderboard.')
  return (await response.json()) as LeaderboardView
}

export async function fetchRewards(): Promise<RewardsView> {
  const response = await apiFetch('/api/rewards')
  if (response.status === 401) throw new Error('Log in to see rewards.')
  if (!response.ok) throw new Error('Could not load rewards.')
  return (await response.json()) as RewardsView
}
