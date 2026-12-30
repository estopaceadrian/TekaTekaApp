import { BadgeMark } from './BadgeMark'
import { nextLockedBadge } from './nextBadge'
import type { BadgeProgress, RewardsView } from './types'

type RewardsPanelProps = {
  username: string
  rewards: RewardsView | null
  error: string | null
  loading: boolean
  onClose?: () => void
  page?: boolean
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
  page = false,
}: RewardsPanelProps) {
  const next = nextLockedBadge(rewards)
  const body = (
      <div
        className={page ? 'rewards-dialog rewards-page' : 'rewards-dialog'}
        role={page ? undefined : 'dialog'}
        aria-modal={page ? undefined : true}
        aria-labelledby="rewards-dialog-title"
        onClick={page ? undefined : (event) => event.stopPropagation()}
      >
        {page || !onClose ? null : (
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
        )}
        <header className="rewards-head">
          {page ? (
            <h1 id="rewards-dialog-title">Rewards</h1>
          ) : (
            <h2 id="rewards-dialog-title">Rewards</h2>
          )}
          <div className="rewards-scoreboard">
            <p className="rewards-score">{rewards ? rewards.points : '—'} EXP</p>
            <p className="rewards-lead">
              {username}
              {rewards ? ` · ${rewards.earnedCount} of ${rewards.totalCount} badges` : null}
            </p>
          </div>
        </header>
        {next ? (
          <section className="rewards-next" aria-labelledby="rewards-next-title">
            <BadgeMark id={next.id} earned={false} />
            <div>
              <h3 className="rewards-section-title" id="rewards-next-title">
                Next: {next.label}
              </h3>
              <p className="rewards-hint">{next.hint}</p>
              {next.target != null ? (
                <span
                  className="rewards-meter"
                  role="progressbar"
                  aria-label={next.progressTitle}
                  aria-valuemin={0}
                  aria-valuemax={next.target}
                  aria-valuenow={next.progress}
                  aria-valuetext={next.hint}
                >
                  <span
                    style={{
                      width: `${Math.round((next.progress / next.target) * 100)}%`,
                    }}
                  />
                </span>
              ) : null}
            </div>
          </section>
        ) : rewards ? (
          <p className="rewards-status">All badges earned.</p>
        ) : null}
        <ul className="rewards-earn">
          <li>+10 EXP pin</li>
          <li>+5 EXP photo</li>
          <li>+2 EXP confirm</li>
        </ul>
        {loading && !rewards ? <p className="rewards-status">Loading badges…</p> : null}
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
                      className={badge.earned ? 'rewards-tile is-earned' : 'rewards-tile'}
                    >
                      <BadgeMark id={badge.id} earned={badge.earned} />
                      <p className="rewards-name">{badge.label}</p>
                      <p className="rewards-detail">{badge.earned ? 'Earned' : badge.hint}</p>
                      {badge.target != null && !badge.earned ? (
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
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          : null}
      </div>
  )

  if (page) {
    return (
      <main className="section-page" aria-labelledby="rewards-dialog-title">
        {body}
      </main>
    )
  }

  return (
    <div className="login-scrim" role="presentation" onClick={onClose}>
      {body}
    </div>
  )
}
