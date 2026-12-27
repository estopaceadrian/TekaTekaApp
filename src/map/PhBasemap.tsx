import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { boundsAround, type Coordinates } from '../location/places'
import type { SharedPin } from '../pins/types'
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  PH_FIT_BOUNDS,
} from './phBounds'
import './PhBasemap.css'

const AREA_ZOOM = 15
const AREA_MIN_ZOOM = 14
const PLACE_ZOOM = 15
const PIN_ZOOM = 16

type MapFocus = {
  lat: number
  lng: number
  zoom: number
}

type PhBasemapProps = {
  userLocation: Coordinates | null
  selectedPlace: Coordinates | null
  pins: SharedPin[]
  draftPin: Coordinates | null
  addingPin: boolean
  selectedPinId: string | null
  onMapClick: (coords: Coordinates) => void
  onPinSelect: (id: string) => void
}

function pinIcon(color: string) {
  return L.divIcon({
    className: 'map-pin',
    html: `<span class="map-pin-dot" style="background:${color}"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}

function ScopeMapToArea({
  areaBounds,
  center,
}: {
  areaBounds: ReturnType<typeof boundsAround>
  center: Coordinates
}) {
  const map = useMap()
  const lat = center.lat
  const lng = center.lng

  useEffect(() => {
    map.invalidateSize({ animate: false })
    map.setMaxBounds(areaBounds)
    map.setMinZoom(AREA_MIN_ZOOM)
    map.setView([lat, lng], AREA_ZOOM, { animate: false })
  }, [areaBounds, lat, lng, map])

  return null
}

function KeepMapSized() {
  const map = useMap()

  useEffect(() => {
    const sync = () => {
      map.invalidateSize({ animate: false })
    }

    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(map.getContainer())
    window.addEventListener('resize', sync)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [map])

  return null
}

function FollowFocus({ focus }: { focus: MapFocus | null }) {
  const map = useMap()
  const lat = focus?.lat
  const lng = focus?.lng
  const zoom = focus?.zoom
  const hasMoved = useRef(false)

  useEffect(() => {
    if (lat == null || lng == null || zoom == null) return

    const center = map.getCenter()
    const alreadyThere =
      Math.abs(center.lat - lat) < 0.00015 &&
      Math.abs(center.lng - lng) < 0.00015 &&
      Math.abs(map.getZoom() - zoom) < 0.1

    if (alreadyThere) {
      hasMoved.current = true
      return
    }

    if (!hasMoved.current) {
      map.setView([lat, lng], zoom, { animate: false })
      hasMoved.current = true
      return
    }

    map.flyTo([lat, lng], zoom, { duration: 0.55, easeLinearity: 0.2 })
  }, [lat, lng, zoom, map])

  return null
}

function MapClickCapture({
  enabled,
  onMapClick,
}: {
  enabled: boolean
  onMapClick: (coords: Coordinates) => void
}) {
  const map = useMap()

  useEffect(() => {
    map.getContainer().classList.toggle('is-adding-pin', enabled)
  }, [enabled, map])

  useMapEvents({
    click(event) {
      if (!enabled) return
      onMapClick({ lat: event.latlng.lat, lng: event.latlng.lng })
    },
  })

  return null
}

function MapPin({
  position,
  color,
}: {
  position: Coordinates
  color: string
}) {
  const icon = useMemo(() => pinIcon(color), [color])
  return <Marker position={[position.lat, position.lng]} icon={icon} />
}

export default function PhBasemap({
  userLocation,
  selectedPlace,
  pins,
  draftPin,
  addingPin,
  selectedPinId,
  onMapClick,
  onPinSelect,
}: PhBasemapProps) {
  const [startLocation] = useState(userLocation)
  const areaCenter = userLocation ?? startLocation
  const areaLat = areaCenter?.lat
  const areaLng = areaCenter?.lng
  const areaBounds = useMemo(
    () =>
      areaLat != null && areaLng != null
        ? boundsAround({ lat: areaLat, lng: areaLng })
        : PH_FIT_BOUNDS,
    [areaLat, areaLng],
  )
  const selectedPin = pins.find((pin) => pin.id === selectedPinId) ?? null
  const focus: MapFocus | null = selectedPin
    ? { lat: selectedPin.lat, lng: selectedPin.lng, zoom: PIN_ZOOM }
    : selectedPlace
      ? { ...selectedPlace, zoom: PLACE_ZOOM }
      : null

  if (!areaCenter) {
    return null
  }

  return (
    <MapContainer
      className="ph-basemap"
      center={[areaCenter.lat, areaCenter.lng]}
      zoom={AREA_ZOOM}
      minZoom={AREA_MIN_ZOOM}
      maxBounds={areaBounds}
      maxBoundsViscosity={1}
      maxZoom={18}
      scrollWheelZoom
    >
      <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} noWrap />
      <KeepMapSized />
      <ScopeMapToArea areaBounds={areaBounds} center={areaCenter} />
      <FollowFocus focus={addingPin ? null : focus} />
      <MapClickCapture enabled={addingPin} onMapClick={onMapClick} />
      {userLocation ? <MapPin position={userLocation} color="#1a73e8" /> : null}
      {selectedPlace ? <MapPin position={selectedPlace} color="#5b4dff" /> : null}
      {draftPin ? <MapPin position={draftPin} color="#d97706" /> : null}
      {pins.map((pin) => (
        <SharedMapPin
          key={pin.id}
          pin={pin}
          selected={pin.id === selectedPinId}
          onSelect={onPinSelect}
        />
      ))}
    </MapContainer>
  )
}

function SharedMapPin({
  pin,
  selected,
  onSelect,
}: {
  pin: SharedPin
  selected: boolean
  onSelect: (id: string) => void
}) {
  const icon = useMemo(() => pinIcon(selected ? '#b45309' : '#d97706'), [selected])

  return (
    <Marker
      position={[pin.lat, pin.lng]}
      icon={icon}
      eventHandlers={{
        click: () => onSelect(pin.id),
      }}
    >
      <Popup>
        <strong>{pin.title}</strong>
        <p>{pin.details}</p>
      </Popup>
    </Marker>
  )
}
