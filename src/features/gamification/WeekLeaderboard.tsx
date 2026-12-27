import type { LeaderboardView } from './types'

type WeekLeaderboardProps = {
  board: LeaderboardView | null
  error: string | null
  highlightUsername: string | null
}

function formatReset(iso: string): string {
  const at = new Date(iso)
  if (Number.isNaN(at.getTime())) return 'Tuesday 6 AM'
  return at.toLocaleString(undefined, {
    timeZone: 'Asia/Manila',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function WeekLeaderboard({ board, error, highlightUsername }: WeekLeaderboardProps) {
  return (
    <section className="week-leaderboard" aria-label="This week contributors">
      <header className="week-leaderboard-head">
        <h2 className="week-leaderboard-title">This week</h2>
        <p className="week-leaderboard-meta">
          Pins +10 · confirms +2 · resets {board ? formatReset(board.resetsAt) : 'Tue 6 AM'} Manila
        </p>
      </header>
      {error ? <p className="week-leaderboard-empty">{error}</p> : null}
      {!error && board && board.entries.length === 0 ? (
        <p className="week-leaderboard-empty">No scores yet. Add or confirm a pin.</p>
      ) : null}
      {board && board.entries.length > 0 ? (
        <ol className="week-leaderboard-list">
          {board.entries.map((row) => (
            <li
              key={row.username}
              className={
                highlightUsername && row.username === highlightUsername
                  ? 'week-leaderboard-row is-you'
                  : 'week-leaderboard-row'
              }
            >
              <span className="week-leaderboard-rank" aria-hidden="true">
                {row.rank}
              </span>
              <span className="week-leaderboard-name">{row.username}</span>
              <span className="week-leaderboard-score">{row.score} pts</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  )
}