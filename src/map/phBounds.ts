import type { LatLngBoundsExpression } from 'leaflet'

/** OSM Standard raster tiles. Keep this URL in one place. */
export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/** Initial fit: whole archipelago, including Batanes and Tawi-Tawi. */
export const PH_FIT_BOUNDS: LatLngBoundsExpression = [
  [4.2, 116.7],
  [21.3, 126.8],
]

/** Pan clamp, slightly larger than the fit bounds. */
export const PH_MAX_BOUNDS: LatLngBoundsExpression = [
  [3.8, 116.3],
  [21.7, 127.2],
]
