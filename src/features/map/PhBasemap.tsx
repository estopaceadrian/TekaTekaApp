import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { boundsAround, type Coordinates } from '../location'
import { type NewPin, type SharedPin } from '../pins'
import { PinForm } from '../pins'
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  PH_FIT_BOUNDS,
} from './phBounds'
import './PhBasemap.css'

const AREA_ZOOM = 17
const AREA_MIN_ZOOM = 15
const PLACE_ZOOM = 16
const PIN_ZOOM = 17

type MapFocus = {
  lat: number
  lng: number
  zoom: number
}

type PhBasemapProps = {
  userLocation: Coordinates | null
  areaCenter?: Coordinates | null
  userAccuracyMeters: number | null
  selectedPlace: Coordinates | null
  pins: SharedPin[]
  pendingPin: SharedPin | null
  draftPin: Coordinates | null
  addingPin: boolean
  selectedPinId: string | null
  referencePinId: string | null
  referencePin: SharedPin | null
  layoutKey: string
  onMapClick: (coords: Coordinates) => void
  onPinSelect: (id: string) => void
  onStartAdd: () => void
  onCancelAdd: () => void
  onSavePin: (input: NewPin, image: File | null) => Promise<void>
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function pinIcon(color: string, label?: string, selected = false) {
  const name = label
    ? `<span class="map-pin-name">${escapeHtml(label)}</span>`
    : ''
  return L.divIcon({
    className: selected ? 'map-pin is-selected' : 'map-pin',
    html: `<span class="map-pin-chip"><span class="map-pin-dot" style="background:${color}"></span>${name}</span>`,
    iconSize: label ? [156, 30] : [32, 32],
    iconAnchor: label ? [15, 15] : [16, 16],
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
  const opened = useRef(false)
  const lastCenter = useRef({ lat, lng })

  useEffect(() => {
    map.invalidateSize({ animate: false })
    map.setMaxBounds(areaBounds)
    map.setMinZoom(AREA_MIN_ZOOM)
    const jumped =
      Math.abs(lastCenter.current.lat - lat) > 0.05 ||
      Math.abs(lastCenter.current.lng - lng) > 0.05
    if (!opened.current || jumped) {
      map.setView([lat, lng], AREA_ZOOM, { animate: false })
      opened.current = true
      lastCenter.current = { lat, lng }
    }
  }, [areaBounds, lat, lng, map])

  return null
}

function KeepMapSized({ layoutKey }: { layoutKey: string }) {
  const map = useMap()

  useEffect(() => {
    const sync = () => {
      map.invalidateSize({ animate: false })
    }

    sync()
    const frame = window.requestAnimationFrame(sync)
    return () => window.cancelAnimationFrame(frame)
  }, [layoutKey, map])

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

function FollowFocus({
  focus,
  focusKey,
}: {
  focus: MapFocus | null
  focusKey: string
}) {
  const map = useMap()
  const lat = focus?.lat
  const lng = focus?.lng
  const zoom = focus?.zoom
  const hasMoved = useRef(false)

  useEffect(() => {
    hasMoved.current = false
  }, [focusKey])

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

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      map.setView([lat, lng], zoom, { animate: false })
      return
    }
    map.flyTo([lat, lng], zoom, { duration: 0.55, easeLinearity: 0.2 })
  }, [lat, lng, zoom, map])

  return null
}

function MapNavigate({ target }: { target: Coordinates | null }) {
  const map = useMap()

  if (!target) return null

  return (
    <div className="map-navigate">
      <button
        type="button"
        aria-label="Recenter on my location"
        onClick={() => {
          const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          if (reduceMotion) {
            map.setView([target.lat, target.lng], AREA_ZOOM, { animate: false })
            return
          }
          map.flyTo([target.lat, target.lng], AREA_ZOOM, {
            duration: 0.55,
            easeLinearity: 0.2,
          })
        }}
      >
        My location
      </button>
    </div>
  )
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
  label,
  interactive = true,
  zIndexOffset = 0,
}: {
  position: Coordinates
  color: string
  label?: string
  interactive?: boolean
  zIndexOffset?: number
}) {
  const icon = useMemo(() => pinIcon(color, label), [color, label])
  return (
    <Marker
      position={[position.lat, position.lng]}
      icon={icon}
      interactive={interactive}
      zIndexOffset={zIndexOffset}
    />
  )
}

export default function PhBasemap({
  userLocation,
  areaCenter = null,
  userAccuracyMeters,
  selectedPlace,
  pins,
  pendingPin,
  draftPin,
  addingPin,
  selectedPinId,
  referencePinId,
  referencePin,
  layoutKey,
  onMapClick,
  onPinSelect,
  onStartAdd,
  onCancelAdd,
  onSavePin,
}: PhBasemapProps) {
  const mapCenter = areaCenter ?? userLocation
  const [startLocation] = useState(mapCenter)
  const scopedCenter = mapCenter ?? startLocation
  const areaLat = scopedCenter?.lat
  const areaLng = scopedCenter?.lng
  const areaBounds = useMemo(
    () =>
      areaLat != null && areaLng != null
        ? boundsAround({ lat: areaLat, lng: areaLng })
        : PH_FIT_BOUNDS,
    [areaLat, areaLng],
  )
  const selectedPin = pins.find((pin) => pin.id === selectedPinId) ?? null
  const browsePin = referencePinId ? pins.find((pin) => pin.id === referencePinId) ?? null : null
  const focus: MapFocus | null = addingPin
    ? browsePin
      ? { lat: browsePin.lat, lng: browsePin.lng, zoom: PIN_ZOOM }
      : null
    : selectedPin
      ? { lat: selectedPin.lat, lng: selectedPin.lng, zoom: PIN_ZOOM }
      : selectedPlace
        ? { ...selectedPlace, zoom: PLACE_ZOOM }
        : null

  if (!scopedCenter) {
    return null
  }

  return (
    <div
      className={[
        'map-stage',
        selectedPinId && !addingPin ? 'is-pin-open' : '',
        addingPin && draftPin ? 'is-form-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <MapContainer
        className="ph-basemap"
        center={[scopedCenter.lat, scopedCenter.lng]}
        zoom={AREA_ZOOM}
        minZoom={AREA_MIN_ZOOM}
        maxBounds={areaBounds}
        maxBoundsViscosity={1}
        maxZoom={18}
        scrollWheelZoom
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} noWrap />
        <KeepMapSized layoutKey={layoutKey} />
        <ScopeMapToArea areaBounds={areaBounds} center={scopedCenter} />
        <FollowFocus focus={focus} focusKey={`${addingPin}:${referencePinId ?? ''}:${selectedPinId ?? ''}`} />
        {selectedPinId && !addingPin ? null : (
          <MapNavigate target={userLocation ?? scopedCenter} />
        )}
        <MapClickCapture enabled={addingPin} onMapClick={onMapClick} />
        {userLocation && userAccuracyMeters != null && userAccuracyMeters > 0 ? (
          <Circle
            center={[userLocation.lat, userLocation.lng]}
            radius={userAccuracyMeters}
            pathOptions={{
              color: '#005533',
              weight: 1,
              fillColor: '#005533',
              fillOpacity: 0.12,
            }}
          />
        ) : null}
        {userLocation ? (
          <MapPin
            position={userLocation}
            color="#005533"
            interactive={!addingPin}
            zIndexOffset={1000}
          />
        ) : null}
        {selectedPlace ? (
          <MapPin position={selectedPlace} color="#00696d" interactive={!addingPin} />
        ) : null}
        {draftPin ? <MapPin position={draftPin} color="#904d00" label="New pin" /> : null}
        {pins.map((pin) => (
          <SharedMapPin
            key={pin.id}
            pin={pin}
            selected={pin.id === selectedPinId}
            referenced={addingPin && pin.id === referencePinId}
            interactive
            onSelect={onPinSelect}
          />
        ))}
      </MapContainer>
      {selectedPinId && !addingPin ? null : (
        <MapAddPin addingPin={addingPin} onStartAdd={onStartAdd} />
      )}
      {addingPin && !draftPin ? (
        <p className="map-add-hint">
          {referencePin
            ? `Showing “${referencePin.title}”. Click the map to place your pin.`
            : 'Click the map to place a pin. Tap a pin in the list or on the map to see where it is.'}
        </p>
      ) : null}
      {addingPin && draftPin ? (
        <PinForm
          draftPin={draftPin}
          pins={pins}
          pendingPin={pendingPin}
          onSave={onSavePin}
          onCancel={onCancelAdd}
        />
      ) : null}
    </div>
  )
}

function MapAddPin({
  addingPin,
  onStartAdd,
}: {
  addingPin: boolean
  onStartAdd: () => void
}) {
  if (addingPin) return null

  return (
    <div className="map-add-pin">
      <button type="button" onClick={onStartAdd}>
        Add pin
      </button>
    </div>
  )
}

function SharedMapPin({
  pin,
  selected,
  referenced,
  interactive,
  onSelect,
}: {
  pin: SharedPin
  selected: boolean
  referenced: boolean
  interactive: boolean
  onSelect: (id: string) => void
}) {
  const color = selected ? '#904d00' : referenced ? '#00696d' : '#136f46'
  const icon = useMemo(
    () => pinIcon(color, pin.title, selected || referenced),
    [color, pin.title, selected, referenced],
  )

  return (
    <Marker
      position={[pin.lat, pin.lng]}
      icon={icon}
      interactive={interactive}
      zIndexOffset={selected || referenced ? 800 : 0}
      eventHandlers={{
        click: () => onSelect(pin.id),
      }}
    />
  )
}
