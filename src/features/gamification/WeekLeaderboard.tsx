import type { LeaderboardView } from './types'

type WeekLeaderboardProps = {
  board: LeaderboardView | null
  error: string | null
  highlightUsername: string | null
}

export function WeekLeaderboard({ board, error, highlightUsername }: WeekLeaderboardProps) {
  const rows = board?.entries.slice(0, 3) ?? []
  const you = highlightUsername
    ? board?.entries.find((row) => row.username === highlightUsername)
    : null

  return (
    <section className="week-leaderboard" aria-labelledby="week-leaderboard-title">
      <header className="week-leaderboard-head">
        <h2 className="week-leaderboard-title" id="week-leaderboard-title">
          This week
        </h2>
        <p className="week-leaderboard-meta">
          {you
            ? `You are #${you.rank} · ${you.score} EXP · resets Tue 6 AM`
            : highlightUsername
              ? 'Add or confirm a pin to enter the board'
              : 'Log in to score · resets Tue 6 AM'}
        </p>
      </header>
      {error ? <p className="week-leaderboard-empty">{error}</p> : null}
      {!error && board && board.entries.length === 0 && !highlightUsername ? (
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
              <span className={`week-leaderboard-rank rank-${row.rank}`}>{row.rank}</span>
              <span className="week-leaderboard-name">{row.username}</span>
              <span className="week-leaderboard-score">{row.score} EXP</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  )
}
