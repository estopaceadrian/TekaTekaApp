export const SAME_SPOT_RADIUS_M = 25
export const SAME_AREA_RADIUS_M = 200
export const NEARBY_VERIFY_RADIUS_KM = 0.5
export const DUPLICATE_RADIUS_KM = SAME_AREA_RADIUS_M / 1000

export type PinPoint = {
  id: string
  title: string
  lat: number
  lng: number
  createdAt: string
}

export type DuplicateMatch<T extends PinPoint = PinPoint> = {
  pin: T
  reason: 'location' | 'title'
}

type Point = {
  lat: number
  lng: number
}

export function toCartesianMeters(point: Point): { x: number; y: number } {
  return {
    x: point.lng * 111320 * Math.cos((point.lat * Math.PI) / 180),
    y: point.lat * 111320,
  }
}

export function cartesianDistanceMeters(from: Point, to: Point): number {
  const start = toCartesianMeters(from)
  const end = toCartesianMeters(to)
  return Math.hypot(end.x - start.x, end.y - start.y)
}

export function normalizePinTitle(title: string): string {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')
}

export function placeKey(title: string): string {
  return normalizePinTitle(title).replace(/\d+$/, '')
}

export function findDuplicatePin<T extends PinPoint>(
  input: { title: string } & Point,
  pins: T[],
): DuplicateMatch<T> | null {
  const sameSpot = pins.find(
    (pin) => cartesianDistanceMeters(input, pin) <= SAME_SPOT_RADIUS_M,
  )
  if (sameSpot) {
    return { pin: sameSpot, reason: 'location' }
  }

  const title = placeKey(input.title)
  if (!title) return null

  const sameTitle = pins.find(
    (pin) =>
      placeKey(pin.title) === title &&
      cartesianDistanceMeters(input, pin) <= SAME_AREA_RADIUS_M,
  )
  return sameTitle ? { pin: sameTitle, reason: 'title' } : null
}

export function duplicatePinError(match: DuplicateMatch): string {
  return match.reason === 'location'
    ? 'A pin is already at this location.'
    : 'This place is already pinned in the same area.'
}

export function collapsePins<T extends PinPoint>(pins: T[]): T[] {
  const kept: T[] = []
  const oldestFirst = [...pins].sort(
    (left, right) =>
      left.createdAt.localeCompare(right.createdAt) || left.id.localeCompare(right.id),
  )

  for (const pin of oldestFirst) {
    const key = placeKey(pin.title)
    const alreadyKept =
      key !== '' &&
      kept.some(
        (item) =>
          placeKey(item.title) === key &&
          cartesianDistanceMeters(item, pin) <= SAME_AREA_RADIUS_M,
      )
    if (!alreadyKept) kept.push(pin)
  }

  return kept.sort(
    (left, right) =>
      right.createdAt.localeCompare(left.createdAt) || right.id.localeCompare(left.id),
  )
}

export function listNearbyPins<T extends PinPoint>(
  point: Point,
  pins: T[],
  radiusKm = NEARBY_VERIFY_RADIUS_KM,
): T[] {
  return pins
    .filter((pin) => cartesianDistanceMeters(point, pin) <= radiusKm * 1000)
    .sort(
      (left, right) =>
        cartesianDistanceMeters(point, left) - cartesianDistanceMeters(point, right),
    )
}
