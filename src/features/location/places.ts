import { PH_PLACES, type PhPlace } from '../../data/phPlaces'
import {
  distanceKm,
  isInsideArea,
  type Coordinates,
} from './geo'

export type { Coordinates, PhPlace }

export type PlaceWithDistance = PhPlace & {
  distanceKm: number | null
}

export function nearestPlace(
  coords: Coordinates,
  places: PhPlace[] = PH_PLACES,
): PhPlace {
  let best = places[0] ?? PH_PLACES[0]
  let bestDistance = Number.POSITIVE_INFINITY

  for (const place of places) {
    const distance = distanceKm(coords, place)
    if (distance < bestDistance) {
      best = place
      bestDistance = distance
    }
  }

  return best
}

export function groupPinsByNearestPlace<T extends Coordinates>(
  pins: T[],
  places: PhPlace[],
): Map<string, T[]> {
  const grouped = new Map<string, T[]>()
  for (const place of places) grouped.set(place.id, [])

  for (const pin of pins) {
    const place = nearestPlace(pin, places)
    const list = grouped.get(place.id)
    if (list) list.push(pin)
    else grouped.set(place.id, [pin])
  }

  return grouped
}

export function listPlaces(
  origin: Coordinates | null,
  query: string,
): PlaceWithDistance[] {
  const needle = query.trim().toLowerCase()
  const matches = PH_PLACES.filter((place) => {
    if (origin && !isInsideArea(place, origin)) return false
    if (!needle) return true
    return (
      place.name.toLowerCase().includes(needle) ||
      place.province.toLowerCase().includes(needle)
    )
  }).map((place) => ({
    ...place,
    distanceKm: origin ? distanceKm(origin, place) : null,
  }))

  matches.sort((a, b) => {
    if (a.distanceKm != null && b.distanceKm != null) {
      return a.distanceKm - b.distanceKm
    }
    return a.name.localeCompare(b.name) || a.province.localeCompare(b.province)
  })

  return matches
}
