import type { PublicUser } from '../auth/types'
import type { PinVoteStats } from '../social/types'

type PinVoteBarProps = {
  authorId: string | null
  user: PublicUser | null
  stats: PinVoteStats | null
  busy: boolean
  error: string | null
  onVote: (value: 1 | -1) => void
  onLogin: () => void
}

export function PinVoteBar({
  authorId,
  user,
  stats,
  busy,
  error,
  onVote,
  onLogin,
}: PinVoteBarProps) {
  const score = stats?.score ?? 0
  const isAuthor = user != null && authorId != null && user.id === authorId
  const canVote = Boolean(user) && !isAuthor && !busy

  return (
    <section className="pin-vote-bar" aria-label="Pin votes">
      <div className="pin-vote-head">
        <p className="pin-vote-score">
          {score} {score === 1 ? 'pt' : 'pts'}
        </p>
        <p className="pin-vote-meta">
          {stats ? `${stats.up} up · ${stats.down} down` : 'Loading votes…'}
        </p>
      </div>
      {error ? (
        <p className="form-error" role="status">
          {error}
        </p>
      ) : null}
      {user ? (
        <div className="pin-vote-actions">
          <button
            type="button"
            className={stats?.mine === 1 ? 'pin-vote-button is-on' : 'pin-vote-button'}
            disabled={!canVote}
            aria-pressed={stats?.mine === 1}
            onClick={() => onVote(1)}
          >
            <VoteArrow up />
            Upvote
          </button>
          <button
            type="button"
            className={stats?.mine === -1 ? 'pin-vote-button is-on is-down' : 'pin-vote-button'}
            disabled={!canVote}
            aria-pressed={stats?.mine === -1}
            onClick={() => onVote(-1)}
          >
            <VoteArrow up={false} />
            Downvote
          </button>
        </div>
      ) : (
        <button type="button" className="secondary-button pin-vote-login" onClick={onLogin}>
          Log in to vote
        </button>
      )}
      <p className="pin-vote-hint">{voteHint(user, isAuthor, score)}</p>
    </section>
  )
}

function voteHint(user: PublicUser | null, isAuthor: boolean, score: number) {
  if (!user) return 'Downvote if this pin is outdated, wrong, or harmful. At 0 the pin is removed.'
  if (isAuthor) return 'Others can upvote, or downvote if this pin is outdated, wrong, or harmful.'
  if (score <= 1) return 'One more downvote can remove this pin. Downvote only if it is outdated, wrong, or harmful.'
  return 'Downvote if this pin is outdated, wrong, or harmful. At 0 the pin is removed.'
}

function VoteArrow({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d={up ? 'M8 3.2 13.2 9H10v3.8H6V9H2.8z' : 'M8 12.8 2.8 7H6V3.2h4V7h3.2z'}
        fill="currentColor"
      />
    </svg>
  )
}
