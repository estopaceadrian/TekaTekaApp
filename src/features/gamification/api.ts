import type { LeaderboardView, RewardsView } from './types'

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

export async function fetchLeaderboard(): Promise<LeaderboardView> {
  const response = await fetch(`${API_BASE}/api/leaderboard`, { credentials: 'include' })
  if (!response.ok) throw new Error('Could not load leaderboard.')
  return (await response.json()) as LeaderboardView
}

export async function fetchRewards(): Promise<RewardsView> {
  const response = await fetch(`${API_BASE}/api/rewards`, { credentials: 'include' })
  if (response.status === 401) throw new Error('Log in to see rewards.')
  if (!response.ok) throw new Error('Could not load rewards.')
  return (await response.json()) as RewardsView
}