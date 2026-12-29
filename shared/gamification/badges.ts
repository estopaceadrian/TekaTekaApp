export type BadgeStats = {
  exp: number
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
  target: number
  progressOf: (stats: BadgeStats) => number
  earned: (stats: BadgeStats) => boolean
  hint: (stats: BadgeStats) => string
}

const EXP_BADGES: Array<{
  id: string
  label: string
  exp: number
  group: string
}> = [
  { id: 'pathfinder', label: 'Pathfinder', exp: 10, group: 'Trail' },
  { id: 'street_scout', label: 'Street scout', exp: 25, group: 'Trail' },
  { id: 'barangay_walker', label: 'Barangay walker', exp: 40, group: 'Trail' },
  { id: 'local_guide', label: 'Local guide', exp: 60, group: 'Trail' },
  { id: 'place_keeper', label: 'Place keeper', exp: 80, group: 'Trail' },
  { id: 'map_hand', label: 'Map hand', exp: 100, group: 'Town' },
  { id: 'route_reader', label: 'Route reader', exp: 125, group: 'Town' },
  { id: 'area_regular', label: 'Area regular', exp: 150, group: 'Town' },
  { id: 'town_marker', label: 'Town marker', exp: 180, group: 'Town' },
  { id: 'city_noter', label: 'City noter', exp: 220, group: 'Town' },
  { id: 'landmark_keeper', label: 'Landmark keeper', exp: 260, group: 'Region' },
  { id: 'province_scout', label: 'Province scout', exp: 300, group: 'Region' },
  { id: 'trail_mapper', label: 'Trail mapper', exp: 350, group: 'Region' },
  { id: 'region_watcher', label: 'Region watcher', exp: 400, group: 'Region' },
  { id: 'island_guide', label: 'Island guide', exp: 460, group: 'Region' },
  { id: 'archipelago_hand', label: 'Archipelago hand', exp: 530, group: 'Atlas' },
  { id: 'map_steward', label: 'Map steward', exp: 610, group: 'Atlas' },
  { id: 'field_captain', label: 'Field captain', exp: 700, group: 'Atlas' },
  { id: 'atlas_keeper', label: 'Atlas keeper', exp: 800, group: 'Atlas' },
  { id: 'tekateka_ace', label: 'TekaTeka ace', exp: 1000, group: 'Atlas' },
]

export const BADGE_CATALOG: BadgeDef[] = EXP_BADGES.map((badge) => ({
  id: badge.id,
  label: badge.label,
  detail: `Reached ${badge.exp} EXP`,
  group: badge.group,
  progressTitle: 'EXP',
  target: badge.exp,
  progressOf: (stats) => stats.exp,
  earned: (stats) => stats.exp >= badge.exp,
  hint: (stats) => `${Math.min(stats.exp, badge.exp)} of ${badge.exp} EXP`,
}))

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
    const progress = Math.min(def.progressOf(stats), def.target)
    return {
      id: def.id,
      label: def.label,
      detail: def.detail,
      earned,
      progress: earned ? def.target : progress,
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

export function sortBadges(badges: UserBadge[]): UserBadge[] {
  const order = new Map(BADGE_CATALOG.map((badge, index) => [badge.id, index]))
  return [...badges].sort(
    (left, right) => (order.get(left.id) ?? 99) - (order.get(right.id) ?? 99),
  )
}
