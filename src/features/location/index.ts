export { LocationGate } from './LocationGate'
export { useGeolocation } from './useGeolocation'
export {
  boundsAround,
  distanceKm,
  formatDistance,
  CURRENT_AREA_RADIUS_KM,
  type Coordinates,
} from './geo'
export { listPlaces, nearestPlace } from './places'
export type { LocationStatus } from './useGeolocation'
export type { PhPlace } from '../../data/phPlaces'

export function loadLocationPanel() {
  return import('./LocationPanel').then((module) => ({ default: module.LocationPanel }))
}
