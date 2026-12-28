import { BadgeMark } from './BadgeMark'
import type { BadgeProgress, RewardsView } from './types'

type RewardsPanelProps = {
  username: string
  rewards: RewardsView | null
  error: string | null
  loading: boolean
  onClose: () => void
}

function groupBadges(badges: BadgeProgress[]) {
  const groups: Array<{ title: string; badges: BadgeProgress[] }> = []
  for (const badge of badges) {
    const existing = groups.find((group) => group.title === badge.group)
    if (existing) existing.badges.push(badge)
    else groups.push({ title: badge.group, badges: [badge] })
  }
  return groups
}

export function RewardsPanel({
  username,
  rewards,
  error,
  loading,
  onClose,
}: RewardsPanelProps) {
  return (
    <div className="login-scrim" role="presentation" onClick={onClose}>
      <div
        className="rewards-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rewards-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="icon-button login-dialog-close"
          aria-label="Close"
          onClick={onClose}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M6.4 5.3 12 10.9l5.6-5.6 1.1 1.1-5.6 5.6 5.6 5.6-1.1 1.1L12 13.1l-5.6 5.6-1.1-1.1 5.6-5.6-5.6-5.6z"
              fill="currentColor"
            />
          </svg>
        </button>
        <h2 id="rewards-dialog-title">Rewards</h2>
        <p className="rewards-lead">
          {username}
          {rewards ? ` · ${rewards.points} pts · ${rewards.earnedCount} of ${rewards.totalCount} badges` : null}
        </p>
        <h3 className="rewards-section-title">How to earn</h3>
        <ul className="rewards-earn">
          <li>Add a pin · +10 pts</li>
          <li>Add a photo to your pin · +5 pts</li>
          <li>Confirm someone else’s pin · +2 pts</li>
        </ul>
        {loading ? <p className="rewards-status">Loading badges…</p> : null}
        {error ? <p className="form-error">{error}</p> : null}
        {rewards
          ? groupBadges(rewards.badges).map((group) => (
              <section key={group.title} className="rewards-group" aria-labelledby={`rewards-${group.title}`}>
                <h3 className="rewards-section-title" id={`rewards-${group.title}`}>
                  {group.title}
                </h3>
                <ul className="rewards-list">
                  {group.badges.map((badge) => (
                    <li
                      key={badge.id}
                      className={badge.earned ? 'rewards-row is-earned' : 'rewards-row'}
                    >
                      <BadgeMark id={badge.id} earned={badge.earned} />
                      <div className="rewards-copy">
                        <p className="rewards-name">{badge.label}</p>
                        <p className="rewards-detail">{badge.detail}</p>
                        {badge.target != null ? (
                          <div className="rewards-progress">
                            <p className="rewards-progress-title">{badge.progressTitle}</p>
                            <p className="rewards-hint">{badge.hint}</p>
                            <span
                              className="rewards-meter"
                              role="progressbar"
                              aria-label={badge.progressTitle}
                              aria-valuemin={0}
                              aria-valuemax={badge.target}
                              aria-valuenow={badge.progress}
                              aria-valuetext={badge.hint}
                            >
                              <span
                                style={{
                                  width: `${Math.round((badge.progress / badge.target) * 100)}%`,
                                }}
                              />
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          : null}
      </div>
    </div>
  )
}
