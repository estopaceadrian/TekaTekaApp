export type BadgeStats = {
  pins: number
  pinsWithPhoto: number
  confirms: number
  isWeekLeader: boolean
}

export type UserBadge = {
  id: string
  label: string
  detail: string
  emoji: string
}

const DEFS = [
  {
    id: 'first_pin',
    label: 'First pin',
    detail: 'Added your first map pin',
    emoji: '📍',
    test: (s: BadgeStats) => s.pins >= 1,
  },
  {
    id: 'photo_proof',
    label: 'Photo proof',
    detail: 'Added a pin with a photo',
    emoji: '📷',
    test: (s: BadgeStats) => s.pinsWithPhoto >= 1,
  },
  {
    id: 'map_contributor',
    label: 'Map contributor',
    detail: 'Added 5 pins',
    emoji: '🗺️',
    test: (s: BadgeStats) => s.pins >= 5,
  },
  {
    id: 'trusted_reporter',
    label: 'Trusted reporter',
    detail: 'Added 10 pins',
    emoji: '⭐',
    test: (s: BadgeStats) => s.pins >= 10,
  },
  {
    id: 'first_confirm',
    label: 'Good eye',
    detail: 'Confirmed a pin is still accurate',
    emoji: '👀',
    test: (s: BadgeStats) => s.confirms >= 1,
  },
  {
    id: 'trusted_confirmer',
    label: 'Trusted confirmer',
    detail: 'Confirmed 10 pins',
    emoji: '✅',
    test: (s: BadgeStats) => s.confirms >= 10,
  },
  {
    id: 'week_leader',
    label: 'Week leader',
    detail: 'Top contributor this week',
    emoji: '🏆',
    test: (s: BadgeStats) => s.isWeekLeader,
  },
] as const

export function badgesForStats(stats: BadgeStats): UserBadge[] {
  return DEFS.filter((def) => def.test(stats)).map((def) => ({
    id: def.id,
    label: def.label,
    detail: def.detail,
    emoji: def.emoji,
  }))
}