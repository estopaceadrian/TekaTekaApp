import { useMemo, type FormEvent } from 'react'
import type { PhPlace } from '../../data/phPlaces'
import {
  distanceKm,
  formatDistance,
  listPlaces,
  nearestPlace,
  type Coordinates,
} from '../location'
import { formatPinCategory, formatPinWhen, type SharedPin } from '../pins'

export type MapLayer = 'all' | 'route' | 'alert' | 'spot'

type NearbyFeedProps = {
  origin: Coordinates
  pins: SharedPin[]
  pinsError: string | null
  query: string
  layer: MapLayer
  selectedPlaceId: string | null
  selectedPinId: string | null
  part?: 'all' | 'controls' | 'list'
  onQueryChange: (query: string) => void
  onLayerChange: (layer: MapLayer) => void
  onSelectPlace: (place: PhPlace) => void
  onSelectPin: (id: string) => void
}

const LAYERS: Array<{ id: MapLayer; label: string }> = [
  { id: 'all', label: 'All layers' },
  { id: 'route', label: 'Routes' },
  { id: 'alert', label: 'Alerts' },
  { id: 'spot', label: 'Spots' },
]

function matchesQuery(value: string, query: string) {
  return value.toLowerCase().includes(query.trim().toLowerCase())
}

export function NearbyFeed({
  origin,
  pins,
  pinsError,
  query,
  layer,
  selectedPlaceId,
  selectedPinId,
  part = 'all',
  onQueryChange,
  onLayerChange,
  onSelectPlace,
  onSelectPin,
}: NearbyFeedProps) {
  const here = nearestPlace(origin)
  const places = useMemo(() => listPlaces(origin, query).slice(0, 8), [origin, query])
  const visiblePins = useMemo(() => {
    const needle = query.trim()
    return pins.filter((pin) => {
      if (!needle) return true
      return matchesQuery(pin.title, needle) || matchesQuery(pin.details, needle)
    })
  }, [pins, query])
  const showSpots = layer === 'all' || layer === 'spot'
  const activeCount = (showSpots ? places.length + visiblePins.length : 0)

  function onSearch(event: FormEvent) {
    event.preventDefault()
    const firstPlace = places[0]
    const firstPin = visiblePins[0]
    if (firstPlace && (!firstPin || (firstPlace.distanceKm ?? 99) <= distanceKm(origin, firstPin))) {
      onSelectPlace(firstPlace)
      return
    }
    if (firstPin) onSelectPin(firstPin.id)
  }

  const controls = (
    <>
      <form className="map-search" role="search" onSubmit={onSearch}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm6.9 10.1 3.5 3.5-1.4 1.4-3.5-3.5 1.4-1.4z"
            fill="currentColor"
          />
        </svg>
        <input
          type="search"
          value={query}
          aria-label="Search cities or pins"
          placeholder="Search a city or pin"
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <button type="submit" aria-label="Submit search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M5 12h12.2l-4.1-4.1 1.4-1.4L21 12l-6.5 6.5-1.4-1.4 4.1-4.1H5v-2z" fill="currentColor" />
          </svg>
        </button>
      </form>

      <div className="map-layers" role="group" aria-label="Map layers">
        {LAYERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={layer === item.id ? 'map-layer is-active' : 'map-layer'}
            aria-pressed={layer === item.id}
            onClick={() => onLayerChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  )

  const list = (
    <>
      <div className="nearby-feed-head">
        <h1>Around {here.name}</h1>
        <span className="nearby-feed-count">{activeCount} nearby</span>
      </div>

      {pinsError ? <p className="nearby-feed-status">{pinsError}</p> : null}

      {layer === 'route' ? (
        <p className="nearby-feed-status">No route data in this area.</p>
      ) : null}
      {layer === 'alert' ? (
        <p className="nearby-feed-status">No alerts in this area.</p>
      ) : null}

      {showSpots ? (
        <ul className="nearby-feed-list">
          {visiblePins.map((pin) => (
            <li key={pin.id}>
              <button
                type="button"
                className={selectedPinId === pin.id ? 'nearby-feed-item is-selected' : 'nearby-feed-item'}
                data-feed-kind="pin"
                onClick={() => onSelectPin(pin.id)}
              >
                <span className="nearby-feed-icon is-spot" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18">
                    <path
                      d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8zm12 1h1.5A2.5 2.5 0 0 1 21 11.5 2.5 2.5 0 0 1 18.5 14H17V9z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <span className="nearby-feed-copy">
                  <strong>{pin.title}</strong>
                  <span>
                    {formatPinCategory(pin.category)} · {formatPinWhen(pin.createdAt)}
                  </span>
                </span>
                <span className="nearby-feed-meta">{formatDistance(distanceKm(origin, pin))}</span>
              </button>
            </li>
          ))}
          {places.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                className={
                  selectedPlaceId === place.id ? 'nearby-feed-item is-selected' : 'nearby-feed-item'
                }
                data-feed-kind="place"
                onClick={() => onSelectPlace(place)}
              >
                <span className="nearby-feed-icon is-place" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18">
                    <path
                      d="M12 3.2c-3.1 0-5.6 2.4-5.6 5.4 0 4 5.6 10.2 5.6 10.2s5.6-6.2 5.6-10.2c0-3-2.5-5.4-5.6-5.4zm0 7.4a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <span className="nearby-feed-copy">
                  <strong>{place.name}</strong>
                  <span>{place.province}</span>
                </span>
                <span className="nearby-feed-meta">
                  {place.distanceKm == null ? '' : formatDistance(place.distanceKm)}
                </span>
              </button>
            </li>
          ))}
          {visiblePins.length === 0 && places.length === 0 ? (
            <li>
              <p className="nearby-feed-status">No nearby spots match this search.</p>
            </li>
          ) : null}
        </ul>
      ) : null}
    </>
  )

  return (
    <div className="nearby-feed">
      {part !== 'list' ? controls : null}
      {part !== 'controls' ? list : null}
    </div>
  )
}

