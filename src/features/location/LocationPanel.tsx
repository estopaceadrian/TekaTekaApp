import { useEffect, useMemo, useState } from 'react'
import type { PhPlace } from '../../data/phPlaces'
import { useLeaderboard, WeekLeaderboard } from '../gamification'
import { formatPinCategory } from '../pins/categoryLabels'
import { PinPhoto } from '../pins/PinPhoto'
import { formatPinWhen, type SharedPin } from '../pins'
import {
  distanceKm,
  formatCoordinates,
  formatDistance,
  groupPinsByNearestPlace,
  listPlaces,
  nearestPlace,
  type Coordinates,
} from './places'

type ColumnStack = 'cities' | 'pins'

type LocationPanelProps = {
  nearest: PhPlace
  origin: Coordinates
  pins: SharedPin[]
  pinsError: string | null
  adding: boolean
  addingPin: boolean
  selectedPlaceId: string | null
  selectedPinId: string | null
  highlightPinId: string | null
  expanded: boolean
  onToggleExpanded: () => void
  onStartAdd: () => void
  onCancelAdd: () => void
  onSelectPlace: (place: PhPlace | null) => void
  onSelectPin: (id: string) => void
  onClearPin: () => void
  viewerUsername?: string | null
}

function ParentRail({
  label,
  onExpand,
  collapsePanel,
  onToggleExpanded,
}: {
  label: string
  onExpand: () => void
  collapsePanel?: boolean
  onToggleExpanded: () => void
}) {
  return (
    <aside className="parent-column-rail" aria-label={label}>
      <div className="parent-rail-controls">
        {collapsePanel ? (
          <button
            type="button"
            className="rail-toggle"
            aria-expanded="true"
            aria-label="Collapse locations"
            onClick={onToggleExpanded}
          >
            <PanelChevron expanded={true} />
          </button>
        ) : null}
        <button
          type="button"
          className="rail-toggle"
          aria-label={`Show ${label}`}
          onClick={onExpand}
        >
          <PanelChevron expanded={false} />
        </button>
      </div>
      <p className="rail-place">{label}</p>
    </aside>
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
  addingPin,
  selectedPlaceId,
  selectedPinId,
  highlightPinId,
  expanded,
  onToggleExpanded,
  onStartAdd,
  onCancelAdd,
  onSelectPlace,
  onSelectPin,
  onClearPin,
  viewerUsername = null,
}: LocationPanelProps) {
  const [query, setQuery] = useState('')
  const [columnStack, setColumnStack] = useState<ColumnStack>('pins')
  const [focusedCityId, setFocusedCityId] = useState<string>(nearest.id)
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

  const focusedCity =
    nearbyPlaces.find((place) => place.id === focusedCityId) ??
    places.find((place) => place.id === focusedCityId) ??
    nearest
  const cityPins = pinsByPlace.get(focusedCity.id) ?? []
  const isAtNearestCity = focusedCity.id === nearest.id
  const pinFocusMode = Boolean(selectedPinId && !addingPin)
  const focusedPin = selectedPinId ? pins.find((pin) => pin.id === selectedPinId) : null
  const leaderboardEnabled = expanded
  const { board: leaderboardBoard, error: leaderboardError } =
    useLeaderboard(leaderboardEnabled)

  useEffect(() => {
    if (selectedPlaceId) {
      setFocusedCityId(selectedPlaceId)
      setColumnStack('pins')
    }
  }, [selectedPlaceId])

  useEffect(() => {
    if (!selectedPinId) return
    const pin = pins.find((item) => item.id === selectedPinId)
    if (!pin) return
    const place = nearestPlace(pin)
    setFocusedCityId(place.id)
    setColumnStack('pins')
  }, [pins, selectedPinId])

  function openCity(place: PhPlace) {
    setFocusedCityId(place.id)
    setColumnStack('pins')
    setQuery('')
    onSelectPlace(place)
  }

  function openProvinceCities() {
    setColumnStack('cities')
    onClearPin()
    onSelectPlace(null)
  }

  if (!expanded) {
    const railLabel =
      pinFocusMode && focusedPin ? focusedPin.title : focusedCity.name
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
        <p className="rail-place">{railLabel}</p>
      </div>
    )
  }

  if (columnStack === 'pins') {
    return (
      <div className="panel-body panel-body-split">
        <div className="nav-columns nav-columns-split">
          <ParentRail
            label={nearest.province}
            onExpand={openProvinceCities}
            onToggleExpanded={onToggleExpanded}
          />
          <section className="nav-column-detail" aria-label={`Pins in ${focusedCity.name}`}>
            <header className="column-head column-head-toolbar">
              <div className="column-head-row">
                <div>
                  <h2 className="column-title">{focusedCity.name}</h2>
                  <p className="column-meta">
                    {isAtNearestCity
                      ? 'You are here'
                      : `${focusedCity.province} · ${formatDistance(distanceKm(origin, focusedCity))}`}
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
              {isAtNearestCity ? (
                <div className="pin-toolbar column-pin-toolbar">
                  {adding ? (
                    <button type="button" className="text-button" onClick={onCancelAdd}>
                      Cancel add pin
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="primary-button primary-button-compact"
                      onClick={onStartAdd}
                    >
                      Add pin
                    </button>
                  )}
                </div>
              ) : null}
            </header>

            {pinsError ? <p className="form-error panel-error">{pinsError}</p> : null}
            {isAtNearestCity && adding ? (
              <p className="pin-hint column-hint">
                {addingPin
                  ? 'Tap a pin to preview on the map, then click the map to place yours.'
                  : 'Place the pin on the map, then fill in the fields there.'}
              </p>
            ) : null}

            {cityPins.length === 0 ? (
              <p className="empty column-empty">
                {isAtNearestCity
                  ? 'No pins here yet. Add a pin to mark a place.'
                  : 'No pins in this city yet.'}
              </p>
            ) : (
              <ul className="column-list column-list-pins">
                {cityPins.map((pin) => (
                  <li key={pin.id}>
                    <button
                      type="button"
                      className={
                        pin.id === highlightPinId
                          ? addingPin
                            ? 'column-item column-item-pin is-reference'
                            : 'column-item column-item-pin is-active'
                          : 'column-item column-item-pin'
                      }
                      onClick={() => onSelectPin(pin.id)}
                    >
                      <span className="column-item-title">{pin.title}</span>
                      <span className="column-item-meta pin-details">{pin.details}</span>
                      <span className="column-item-meta">
                        {pin.category !== 'other' ? `${formatPinCategory(pin.category)} · ` : null}
                        {formatDistance(distanceKm(origin, pin))} · {formatPinWhen(pin.createdAt)}
                      </span>
                      {pin.imageUrl ? (
                        <PinPhoto
                          className="pin-list-image"
                          src={pin.imageUrl}
                          alt={`Photo of ${pin.title}`}
                        />
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <WeekLeaderboard
              board={leaderboardBoard}
              error={leaderboardError}
              highlightUsername={viewerUsername}
            />
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="panel-body">
      <div className="panel-toolbar">
        <nav className="nav-trail" aria-label="Location path">
          <span className="nav-trail-current" aria-current="page">
            {nearest.province}
          </span>
        </nav>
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

      {pinsError ? <p className="form-error panel-error">{pinsError}</p> : null}

      <div className="nav-columns nav-columns-single">
        {columnStack === 'cities' ? (
          <section className="nav-column nav-column-full" aria-label="Nearby cities">
            <header className="column-head">
              <h2 className="column-title">{nearest.province}</h2>
              <p className="column-meta">
                {nearbyPlaces.length} cities · {formatCoordinates(origin)}
              </p>
            </header>
            <label className="search column-search">
              <span className="visually-hidden">Find city</span>
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                <path
                  d="M12.8 12.8 17 17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="search"
                value={query}
                placeholder="Find city"
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <ul className="column-list">
              {places.length === 0 ? (
                <li>
                  <p className="empty">No match.</p>
                </li>
              ) : (
                places.map((place) => {
                  const pinCount = pinsByPlace.get(place.id)?.length ?? 0
                  const isCurrent = place.id === nearest.id
                  return (
                    <li key={place.id}>
                      <button type="button" className="column-item" onClick={() => openCity(place)}>
                        <span className="column-item-title">{place.name}</span>
                        <span className="column-item-meta">
                          {isCurrent ? 'Here' : null}
                          {isCurrent && place.distanceKm != null ? ' · ' : null}
                          {place.distanceKm != null ? formatDistance(place.distanceKm) : null}
                          {pinCount > 0
                            ? ` · ${pinCount} pin${pinCount === 1 ? '' : 's'}`
                            : null}
                        </span>
                      </button>
                    </li>
                  )
                })
              )}
            </ul>
            <WeekLeaderboard
              board={leaderboardBoard}
              error={leaderboardError}
              highlightUsername={viewerUsername}
            />
          </section>
        ) : null}
      </div>
    </div>
  )
}