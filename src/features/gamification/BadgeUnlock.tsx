import { BadgeMark } from './BadgeMark'
import type { UserBadge } from './types'

type BadgeUnlockProps = {
  badges: UserBadge[]
  onClose: () => void
}

export function BadgeUnlock({ badges, onClose }: BadgeUnlockProps) {
  if (badges.length === 0) return null
  const first = badges[0]
  if (!first) return null

  return (
    <div className="login-scrim" role="presentation" onClick={onClose}>
      <div
        className="badge-unlock"
        role="dialog"
        aria-modal="true"
        aria-labelledby="badge-unlock-title"
        onClick={(event) => event.stopPropagation()}
      >
        <BadgeMark id={first.id} />
        <h2 id="badge-unlock-title">
          {badges.length === 1 ? first.label : `${badges.length} new badges`}
        </h2>
        <p>
          {badges.length === 1
            ? first.detail
            : badges.map((badge) => badge.label).join(' · ')}
        </p>
        <button type="button" className="primary-button" onClick={onClose}>
          Keep going
        </button>
      </div>
    </div>
  )
}
