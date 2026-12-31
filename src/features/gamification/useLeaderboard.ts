import { useCallback, useEffect, useState } from 'react'
import { fetchLeaderboard } from './api'
import type { LeaderboardView } from './types'

const POLL_MS = 60_000

export function useLeaderboard(enabled: boolean) {
  const [board, setBoard] = useState<LeaderboardView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(enabled)

  const reload = useCallback(async () => {
    if (!enabled) return
    try {
      setBoard(await fetchLeaderboard())
      setError(null)
    } catch {
      setError('Leaderboard unavailable.')
    } finally {
      setLoading(false)
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    // First load runs just after the effect, not synchronously inside it.
    const first = window.setTimeout(() => void reload(), 0)
    const timer = window.setInterval(() => void reload(), POLL_MS)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [enabled, reload])

  return { board, error, loading }
}