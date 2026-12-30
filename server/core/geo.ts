import { CURRENT_AREA_RADIUS_KM } from '../../shared/config.ts'

type Point = {
  lat: number
  lng: number
}

const EARTH_RADIUS_KM = 6371

export function distanceKm(from: Point, to: Point): number {
  const toRad = (value: number) => (value * Math.PI) / 180
  const dLat = toRad(to.lat - from.lat)
  const dLng = toRad(to.lng - from.lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)))
}

export type AreaQuery = {
  lat: number
  lng: number
  radiusKm: number
}

export function areaBox(area: AreaQuery): {
  minLat: number
  maxLat: number
  minLng: number
  maxLng: number
} {
  const latDelta = area.radiusKm / 111
  const lngDelta =
    area.radiusKm / (111 * Math.max(0.01, Math.cos((area.lat * Math.PI) / 180)))
  return {
    minLat: area.lat - latDelta,
    maxLat: area.lat + latDelta,
    minLng: area.lng - lngDelta,
    maxLng: area.lng + lngDelta,
  }
}

export function parseAreaQuery(url: string): AreaQuery | string {
  const query = url.includes('?') ? url.slice(url.indexOf('?') + 1) : ''
  if (!query) return 'Area filter needs lat, lng, and radiusKm.'

  const params = new URLSearchParams(query)
  const lat = Number(params.get('lat'))
  const lng = Number(params.get('lng'))
  const radiusKm = Number(params.get('radiusKm') ?? String(CURRENT_AREA_RADIUS_KM))

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(radiusKm)) {
    return 'Area filter needs numeric lat, lng, and radiusKm.'
  }
  if (lat < 3.8 || lat > 21.7 || lng < 114 || lng > 127.2) {
    return 'Area filter must stay inside the Philippines map.'
  }
  if (radiusKm <= 0 || radiusKm > 50) {
    return 'Area radius must be between 0 and 50 km.'
  }

  return { lat, lng, radiusKm }
}
