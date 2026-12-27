import { useEffect } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  PH_FIT_BOUNDS,
  PH_MAX_BOUNDS,
} from './phBounds'
import './PhBasemap.css'

function LockMinZoomToFittedView() {
  const map = useMap()

  useEffect(() => {
    map.fitBounds(PH_FIT_BOUNDS)
    map.setMinZoom(map.getZoom())
  }, [map])

  return null
}

export default function PhBasemap() {
  return (
    <MapContainer
      className="ph-basemap"
      bounds={PH_FIT_BOUNDS}
      maxBounds={PH_MAX_BOUNDS}
      maxBoundsViscosity={1}
      maxZoom={18}
      scrollWheelZoom={false}
    >
      <TileLayer
        url={OSM_TILE_URL}
        attribution={OSM_ATTRIBUTION}
        bounds={PH_MAX_BOUNDS}
        noWrap
      />
      <LockMinZoomToFittedView />
    </MapContainer>
  )
}
