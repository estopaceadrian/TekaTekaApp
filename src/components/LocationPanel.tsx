import { useMemo, useState } from 'react'
import type { PhPlace } from '../data/phPlaces'
import {
  distanceKm,
  formatCoordinates,
  formatDistance,
  groupPinsByNearestPlace,
  listPlaces,
  type Coordinates,
} from '../location/places'
import { formatAddedAt } from '../pins/format'
import type { NewPin, SharedPin } from '../pins/types'
import { PinForm } from './PinForm'

type LocationPanelProps = {
  nearest: PhPlace
  origin: Coordinates
  pins: SharedPin[]
  pinsError: string | null
  adding: boolean
  draftPin: Coordinates | null
  selectedPlaceId: string | null
  selectedPinId: string | null
  expanded: boolean
  onToggleExpanded: () => void
  onStartAdd: () => void
  onCancelAdd: () => void
  onSavePin: (input: NewPin, image: File | null) => Promise<void>
  onSelectPlace: (place: PhPlace) => void
  onSelectPin: (id: string) => void
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d={open ? 'M3 6l5 5 5-5' : 'M6 3l5 5-5 5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PanelChevron({ expanded }: { expanded: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d={expanded ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LocationPanel({
  nearest,
  origin,
  pins,
  pinsError,
  adding,
  draftPin,
  selectedPlaceId,
  selectedPinId,
  expanded,
  onToggleExpanded,
  onStartAdd,
  onCancelAdd,
  onSavePin,
  onSelectPlace,
  onSelectPin,
}: LocationPanelProps) {
  const [query, setQuery] = useState('')
  const [provinceOpen, setProvinceOpen] = useState(true)
  const [openCityIds, setOpenCityIds] = useState<string[]>([nearest.id])
  const originLat = origin.lat
  const originLng = origin.lng
  const nearbyPlaces = useMemo(
    () => listPlaces({ lat: originLat, lng: originLng }, ''),
    [originLat, originLng],
  )
  const places = useMemo(
    () => listPlaces({ lat: originLat, lng: originLng }, query),
    [originLat, originLng, query],
  )
  const pinsByPlace = useMemo(
    () => groupPinsByNearestPlace(pins, nearbyPlaces),
    [nearbyPlaces, pins],
  )

  function toggleCity(placeId: string) {
    setOpenCityIds((current) =>
      current.includes(placeId)
        ? current.filter((id) => id !== placeId)
        : [...current, placeId],
    )
  }

  if (!expanded) {
    return (
      <div className="panel-rail">
        <button
          type="button"
          className="rail-toggle"
          aria-expanded="false"
          aria-label="Expand locations"
          onClick={onToggleExpanded}
        >
          <PanelChevron expanded={false} />
        </button>
        <p className="rail-place">{nearest.name}</p>
      </div>
    )
  }

  return (
    <div className="panel-body">
      <div className="panel-toolbar">
        <div>
          <h1>{nearest.name}</h1>
          <p className="lede">
            Near {nearest.name}, {nearest.province}. {formatCoordinates(origin)}
          </p>
        </div>
        <button
          type="button"
          className="rail-toggle"
          aria-expanded="true"
          aria-label="Collapse locations"
          onClick={onToggleExpanded}
        >
          <PanelChevron expanded={true} />
        </button>
      </div>

      <label className="search">
        <span className="visually-hidden">Find city</span>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12.8 12.8 17 17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={query}
          placeholder="Find city"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      {pinsError ? <p className="form-error">{pinsError}</p> : null}

      <section className="location-tree" aria-label="Locations">
        <button
          type="button"
          className="tree-node tree-province"
          aria-expanded={provinceOpen}
          onClick={() => setProvinceOpen((open) => !open)}
        >
          <Chevron open={provinceOpen} />
          <span>
            <span className="place-name">{nearest.province}</span>
            <span className="place-meta">
              Province · {nearbyPlaces.length} nearby cities
            </span>
          </span>
        </button>

        {provinceOpen ? (
          <ul className="tree-branch">
            {places.length === 0 ? (
              <li>
                <p className="empty">No cities match that search.</p>
              </li>
            ) : (
              places.map((place) => {
                const cityOpen = openCityIds.includes(place.id) || Boolean(query.trim())
                const cityPins = pinsByPlace.get(place.id) ?? []
                const isCurrent = place.id === nearest.id
                return (
                  <li key={place.id}>
                    <div className="tree-city-row">
                      <button
                        type="button"
                        className="tree-toggle"
                        aria-expanded={cityOpen}
                        aria-label={`${cityOpen ? 'Collapse' : 'Expand'} ${place.name}`}
                        onClick={() => toggleCity(place.id)}
                      >
                        <Chevron open={cityOpen} />
                      </button>
                      <button
                        type="button"
                        className={
                          place.id === selectedPlaceId ? 'tree-node is-selected' : 'tree-node'
                        }
                        onClick={() => {
                          onSelectPlace(place)
                          if (!openCityIds.includes(place.id)) toggleCity(place.id)
                        }}
                      >
                        <span>
                          <span className="place-name">{place.name}</span>
                          <span className="place-meta">
                            {isCurrent ? 'You are here' : place.province}
                            {place.distanceKm != null
                              ? ` · ${formatDistance(place.distanceKm)}`
                              : ''}
                            {cityPins.length > 0
                              ? ` · ${cityPins.length} pin${cityPins.length === 1 ? '' : 's'}`
                              : ''}
                          </span>
                        </span>
                      </button>
                    </div>

                    {cityOpen ? (
                      <div className="tree-branch">
                        {isCurrent ? (
                          <div className="pin-toolbar">
                            <h2 className="list-heading">Pins</h2>
                            {adding ? (
                              <button type="button" className="text-button" onClick={onCancelAdd}>
                                Cancel
                              </button>
                            ) : (
                              <button type="button" className="primary-button" onClick={onStartAdd}>
                                Add pin
                              </button>
                            )}
                          </div>
                        ) : null}

                        {isCurrent && adding ? (
                          <PinForm draftPin={draftPin} onSave={onSavePin} />
                        ) : null}

                        {cityPins.length === 0 ? (
                          <p className="empty">No pins in this city yet.</p>
                        ) : (
                          <ul className="tree-pins">
                            {cityPins.map((pin) => (
                              <li key={pin.id}>
                                <button
                                  type="button"
                                  className={
                                    pin.id === selectedPinId ? 'tree-pin is-selected' : 'tree-pin'
                                  }
                                  onClick={() => onSelectPin(pin.id)}
                                >
                                  <span className="place-name">{pin.title}</span>
                                  <span className="place-meta pin-details">{pin.details}</span>
                                  <span className="place-meta">
                                    {formatDistance(distanceKm(origin, pin))} ·{' '}
                                    {formatAddedAt(pin.createdAt)}
                                  </span>
                                  {pin.imageUrl ? (
                                    <img className="pin-list-image" src={pin.imageUrl} alt="" />
                                  ) : null}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : null}
                  </li>
                )
              })
            )}
          </ul>
        ) : null}
      </section>
    </div>
  )
}
