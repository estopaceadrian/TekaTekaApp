import { CACHE_TTL_MS } from '../../../shared/config.ts'
import { createTtlCache } from '../../core/cache.ts'
import type { AreaQuery } from '../../core/geo.ts'
import type { PinChangelogEntry, SharedPin } from './types.ts'

const pinReads = createTtlCache<SharedPin[]>(CACHE_TTL_MS)
const changelogReads = createTtlCache<PinChangelogEntry[]>(CACHE_TTL_MS)

export function areaCacheKey(area: AreaQuery): string {
  return `${area.lat.toFixed(4)}:${area.lng.toFixed(4)}:${area.radiusKm}`
}

export function cachedPinList(area: AreaQuery, load: () => SharedPin[]): SharedPin[] {
  const key = areaCacheKey(area)
  const hit = pinReads.get(key)
  if (hit) return hit
  const value = load()
  pinReads.set(key, value)
  return value
}

export function cachedChangelog(
  area: AreaQuery,
  load: () => PinChangelogEntry[],
): PinChangelogEntry[] {
  const key = areaCacheKey(area)
  const hit = changelogReads.get(key)
  if (hit) return hit
  const value = load()
  changelogReads.set(key, value)
  return value
}

export function invalidatePinReads() {
  pinReads.clear()
  changelogReads.clear()
}
