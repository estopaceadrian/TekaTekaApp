import { useState } from 'react'
import type { LeaderboardView } from './types'

type WeekLeaderboardProps = {
  board: LeaderboardView | null
  error: string | null
  highlightUsername: string | null
}

export function WeekLeaderboard({ board, error, highlightUsername }: WeekLeaderboardProps) {
  const leader = board?.entries[0]
  const rows = board?.entries.slice(0, 3) ?? []
  const [open, setOpen] = useState(false)

  return (
    <details
      className="week-leaderboard"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="week-leaderboard-head">
        <span className="week-leaderboard-title">This week</span>
        <span className="week-leaderboard-meta">
          {leader
            ? `${leader.username} leads · resets Tue 6 AM`
            : 'Add or confirm a pin to score this week'}
        </span>
      </summary>
      {error ? <p className="week-leaderboard-empty">{error}</p> : null}
      {!error && board && board.entries.length === 0 ? (
        <p className="week-leaderboard-empty">No scores yet. Add or confirm a pin.</p>
      ) : null}
      {rows.length > 0 ? (
        <ol className="week-leaderboard-list">
          {rows.map((row) => (
            <li
              key={row.username}
              className={
                highlightUsername && row.username === highlightUsername
                  ? 'week-leaderboard-row is-you'
                  : 'week-leaderboard-row'
              }
            >
              <span className="week-leaderboard-rank">{row.rank}</span>
              <span className="week-leaderboard-name">{row.username}</span>
              <span className="week-leaderboard-score">{row.score} pts</span>
            </li>
          ))}
        </ol>
      ) : null}
    </details>
  )
}