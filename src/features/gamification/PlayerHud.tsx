import { BADGE_CATALOG } from '../../../shared/gamification/badges'
import { BadgeMark } from './BadgeMark'
import { nextLockedBadge } from './nextBadge'
import type { RewardsView } from './types'
import type { PublicUser } from '../auth'

type PlayerHudProps = {
  user: PublicUser
  rewards: RewardsView | null
  onOpenRewards: () => void
}

export function PlayerHud({ user, rewards, onOpenRewards }: PlayerHudProps) {
  const next = nextLockedBadge(rewards)
  const earnedCount = rewards?.earnedCount ?? user.badges.length
  const totalCount = rewards?.totalCount ?? BADGE_CATALOG.length
  const meter =
    next?.target != null && next.target > 0
      ? Math.round((next.progress / next.target) * 100)
      : 0

  return (
    <button
      type="button"
      className="player-hud"
      onClick={onOpenRewards}
      aria-label={`Open rewards for ${user.username}, ${user.points} EXP`}
    >
      <span className="player-hud-name">{user.username}</span>
      <span className="player-hud-score">{user.points} EXP</span>
      <span className="player-hud-meta">
        {earnedCount}/{totalCount}
      </span>
      {next ? (
        <span className="player-hud-next">
          <BadgeMark id={next.id} earned={false} />
          <span className="player-hud-next-copy">
            <span className="player-hud-next-label">Next: {next.label}</span>
            {next.target != null ? (
              <span
                className="player-hud-meter"
                role="progressbar"
                aria-label={next.progressTitle}
                aria-valuemin={0}
                aria-valuemax={next.target}
                aria-valuenow={next.progress}
                aria-valuetext={next.hint}
              >
                <span style={{ width: `${meter}%` }} />
              </span>
            ) : null}
          </span>
        </span>
      ) : rewards ? (
        <span className="player-hud-meta">All badges earned</span>
      ) : null}
    </button>
  )
}
