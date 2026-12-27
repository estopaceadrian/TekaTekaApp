import type { LeaderboardView } from './types'

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

export async function fetchLeaderboard(): Promise<LeaderboardView> {
  const response = await fetch(`${API_BASE}/api/leaderboard`, { credentials: 'include' })
  if (!response.ok) throw new Error('Could not load leaderboard.')
  return (await response.json()) as LeaderboardView
}