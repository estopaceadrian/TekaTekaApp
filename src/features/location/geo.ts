import type { LatLngBoundsExpression } from 'leaflet'
import { CURRENT_AREA_RADIUS_KM } from '../../../shared/config.ts'

export type Coordinates = {
  lat: number
  lng: number
}

export { CURRENT_AREA_RADIUS_KM }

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
