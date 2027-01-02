import { useLeaderboard } from './useLeaderboard'
import { WeekLeaderboard } from './WeekLeaderboard'

type WeekPageProps = {
  username: string | null
}

export function WeekPage({ username }: WeekPageProps) {
  const { board, error, loading } = useLeaderboard(true)

  return (
    <main className="section-page" aria-labelledby="week-leaderboard-title">
      <WeekLeaderboard
        board={board}
        error={error}
        loading={loading}
        highlightUsername={username}
        full
      />
    </main>
  )
}
