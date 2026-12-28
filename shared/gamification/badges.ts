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
}

export type BadgeProgress = UserBadge & {
  earned: boolean
  progress: number
  target: number | null
  hint: string
  group: string
  progressTitle: string
}

type BadgeDef = {
  id: string
  label: string
  detail: string
  group: string
  progressTitle: string
  target: number | null
  progressOf: (stats: BadgeStats) => number
  earned: (stats: BadgeStats) => boolean
  hint: (stats: BadgeStats) => string
}

export const BADGE_CATALOG: BadgeDef[] = [
  {
    id: 'first_pin',
    label: 'First pin',
    detail: 'Added your first map pin',
    group: 'Adding pins',
    progressTitle: 'Pins added',
    target: 1,
    progressOf: (s) => s.pins,
    earned: (s) => s.pins >= 1,
    hint: (s) => `${Math.min(s.pins, 1)} of 1 pin`,
  },
  {
    id: 'map_contributor',
    label: 'Map contributor',
    detail: 'Added 5 pins',
    group: 'Adding pins',
    progressTitle: 'Pins added',
    target: 5,
    progressOf: (s) => s.pins,
    earned: (s) => s.pins >= 5,
    hint: (s) => `${Math.min(s.pins, 5)} of 5 pins`,
  },
  {
    id: 'trusted_reporter',
    label: 'Trusted reporter',
    detail: 'Added 10 pins',
    group: 'Adding pins',
    progressTitle: 'Pins added',
    target: 10,
    progressOf: (s) => s.pins,
    earned: (s) => s.pins >= 10,
    hint: (s) => `${Math.min(s.pins, 10)} of 10 pins`,
  },
  {
    id: 'photo_proof',
    label: 'Photo proof',
    detail: 'Added a pin with a photo',
    group: 'Photos',
    progressTitle: 'Photo pins',
    target: 1,
    progressOf: (s) => s.pinsWithPhoto,
    earned: (s) => s.pinsWithPhoto >= 1,
    hint: (s) => `${Math.min(s.pinsWithPhoto, 1)} of 1 photo pin`,
  },
  {
    id: 'first_confirm',
    label: 'Good eye',
    detail: 'Confirmed a pin is still accurate',
    group: 'Confirming pins',
    progressTitle: 'Pins confirmed',
    target: 1,
    progressOf: (s) => s.confirms,
    earned: (s) => s.confirms >= 1,
    hint: (s) => `${Math.min(s.confirms, 1)} of 1 confirm`,
  },
  {
    id: 'regular_confirmer',
    label: 'Regular confirmer',
    detail: 'Confirmed 5 pins',
    group: 'Confirming pins',
    progressTitle: 'Pins confirmed',
    target: 5,
    progressOf: (s) => s.confirms,
    earned: (s) => s.confirms >= 5,
    hint: (s) => `${Math.min(s.confirms, 5)} of 5 confirms`,
  },
  {
    id: 'trusted_confirmer',
    label: 'Trusted confirmer',
    detail: 'Confirmed 10 pins',
    group: 'Confirming pins',
    progressTitle: 'Pins confirmed',
    target: 10,
    progressOf: (s) => s.confirms,
    earned: (s) => s.confirms >= 10,
    hint: (s) => `${Math.min(s.confirms, 10)} of 10 confirms`,
  },
  {
    id: 'week_leader',
    label: 'Week leader',
    detail: 'Finished a week at the top of This week',
    group: 'This week',
    progressTitle: 'Week lead',
    target: 1,
    progressOf: (s) => (s.isWeekLeader ? 1 : 0),
    earned: (s) => s.isWeekLeader,
    hint: (s) => (s.isWeekLeader ? 'Leading this week' : 'Lead This week to earn'),
  },
]

export function badgesForStats(stats: BadgeStats): UserBadge[] {
  return BADGE_CATALOG.filter((def) => def.earned(stats)).map((def) => ({
    id: def.id,
    label: def.label,
    detail: def.detail,
  }))
}

export function catalogForStats(
  stats: BadgeStats,
  persistedIds: ReadonlySet<string>,
): BadgeProgress[] {
  return BADGE_CATALOG.map((def) => {
    const earned = persistedIds.has(def.id) || def.earned(stats)
    const progress = def.target == null ? (earned ? 1 : 0) : Math.min(def.progressOf(stats), def.target)
    return {
      id: def.id,
      label: def.label,
      detail: def.detail,
      earned,
      progress: earned && def.target != null ? def.target : progress,
      target: def.target,
      hint: earned ? 'Earned' : def.hint(stats),
      group: def.group,
      progressTitle: def.progressTitle,
    }
  })
}

export function badgeById(id: string): UserBadge | null {
  const def = BADGE_CATALOG.find((item) => item.id === id)
  return def ? { id: def.id, label: def.label, detail: def.detail } : null
}
