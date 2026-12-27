import type { Coordinates } from '../location/places'
import {
  cartesianDistanceMeters,
  listNearbyPins as listNearbyPinPoints,
  NEARBY_VERIFY_RADIUS_KM,
} from '../../../shared/pins/duplicates'
import type { SharedPin } from './types'

export {
  SAME_AREA_RADIUS_M,
  SAME_SPOT_RADIUS_M,
  collapsePins,
  duplicatePinError,
  findDuplicatePin,
  normalizePinTitle,
  placeKey,
} from '../../../shared/pins/duplicates'

export function listNearbyPins(
  point: Coordinates,
  pins: SharedPin[],
  radiusKm = NEARBY_VERIFY_RADIUS_KM,
): Array<SharedPin & { distanceKm: number }> {
  return listNearbyPinPoints(point, pins, radiusKm).map((pin) => ({
    ...pin,
    distanceKm: cartesianDistanceMeters(point, pin) / 1000,
  }))
}
