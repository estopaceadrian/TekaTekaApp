import type { UserBadge } from './types'

type UserBadgeStripProps = {
  badges: UserBadge[]
  compact?: boolean
}

export function UserBadgeStrip({ badges, compact = false }: UserBadgeStripProps) {
  if (badges.length === 0) return null

  return (
    <ul
      className={compact ? 'user-badges user-badges-compact' : 'user-badges'}
      aria-label={`${badges.length} badges`}
    >
      {badges.map((badge) => (
        <li key={badge.id}>
          <span
            className="user-badge"
            title={`${badge.label} — ${badge.detail}`}
            aria-label={`${badge.label}: ${badge.detail}`}
          >
            <span className="user-badge-emoji" aria-hidden="true">
              {badge.emoji}
            </span>
            {compact ? null : <span className="user-badge-label">{badge.label}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function newBadgeLabels(
  before: UserBadge[],
  after: UserBadge[],
): string[] {
  const known = new Set(before.map((badge) => badge.id))
  return after.filter((badge) => !known.has(badge.id)).map((badge) => badge.label)
}