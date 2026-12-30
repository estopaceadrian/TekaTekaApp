import type { LatLngBoundsExpression } from 'leaflet'
import { PH_PLACES, type PhPlace } from '../../data/phPlaces'
import { CURRENT_AREA_RADIUS_KM } from '../../../shared/config.ts'

export type Coordinates = {
  lat: number
  lng: number
}

export { CURRENT_AREA_RADIUS_KM }

export type PlaceWithDistance = PhPlace & {
  distanceKm: number | null
}

const EARTH_RADIUS_KM = 6371

export function distanceKm(from: Coordinates, to: Coordinates): number {
  const toRad = (value: number) => (value * Math.PI) / 180
  const dLat = toRad(to.lat - from.lat)
  const dLng = toRad(to.lng - from.lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)))
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.max(1, Math.round(km * 1000))} m away`
  }
  if (km < 10) {
    return `${km.toFixed(1)} km away`
  }
  return `${Math.round(km)} km away`
}

export function formatCoordinates(coords: Coordinates): string {
  return `${coords.lat.toFixed(4)}°, ${coords.lng.toFixed(4)}°`
}

export function boundsAround(
  center: Coordinates,
  radiusKm = CURRENT_AREA_RADIUS_KM,
): LatLngBoundsExpression {
  const latDelta = radiusKm / 111
  const lngDelta = radiusKm / (111 * Math.cos((center.lat * Math.PI) / 180))
  return [
    [center.lat - latDelta, center.lng - lngDelta],
    [center.lat + latDelta, center.lng + lngDelta],
  ]
}

export function isInsideArea(
  point: Coordinates,
  center: Coordinates,
  radiusKm = CURRENT_AREA_RADIUS_KM,
): boolean {
  return distanceKm(center, point) <= radiusKm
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
