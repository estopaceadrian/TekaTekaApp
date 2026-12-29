import { BadgeMark } from './BadgeMark'
import type { UserBadge } from './types'

type UserBadgeStripProps = {
  badges: UserBadge[]
  compact?: boolean
}

export function UserBadgeStrip({ badges, compact = false }: UserBadgeStripProps) {
  if (badges.length === 0) return null
  const shown = compact ? badges.slice(0, 3) : badges

  return (
    <ul
      className={compact ? 'user-badges user-badges-compact' : 'user-badges'}
      aria-label={`${badges.length} badges`}
    >
      {shown.map((badge) => (
        <li key={badge.id}>
          <span
            className="user-badge"
            title={`${badge.label} — ${badge.detail}`}
            aria-label={`${badge.label}: ${badge.detail}`}
          >
            <BadgeMark id={badge.id} />
            {compact ? null : <span className="user-badge-label">{badge.label}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
