import { lazy, Suspense, useMemo, useState } from 'react'
import {
  formatCoordinates,
  formatDistance,
  isInsideArea,
  listPlaces,
  nearestPlace,
  type Coordinates,
} from './location/places'
import { useGeolocation } from './location/useGeolocation'
import { usePins } from './pins/usePins'
import './App.css'

const PhBasemap = lazy(() => import('./map/PhBasemap'))
const PAGE_SIZE = 6

function pageWindow(current: number, total: number): number[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const start = Math.max(1, Math.min(current - 2, total - 4))
  return Array.from({ length: 5 }, (_, index) => start + index)
}

function App() {
  const location = useGeolocation()
  const { pins, error: pinsError, addPin } = usePins()
  const areaOrigin = location.coords
  const areaPins = areaOrigin
    ? pins.filter((pin) => isInsideArea(pin, areaOrigin))
    : []
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [addingPin, setAddingPin] = useState(false)
  const [draftPin, setDraftPin] = useState<Coordinates | null>(null)
  const [pinTitle, setPinTitle] = useState('')
  const [pinDetails, setPinDetails] = useState('')
  const [pinFormError, setPinFormError] = useState<string | null>(null)
  const [savingPin, setSavingPin] = useState(false)
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)

  const nearest = location.coords ? nearestPlace(location.coords) : null
  const places = useMemo(() => {
    const listed = listPlaces(location.coords, query)
    if (!query.trim() && nearest) {
      return listed.filter((place) => place.id !== nearest.id)
    }
    return listed
  }, [location.coords, nearest, query])
  const pageCount = Math.max(1, Math.ceil(places.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visiblePlaces = places.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )
  const selectedPlace =
    places.find((place) => place.id === selectedId) ??
    listPlaces(null, '').find((place) => place.id === selectedId) ??
    null
  const title =
    location.status === 'locating'
      ? 'Finding your location'
      : nearest
        ? nearest.name
        : 'Your location'
  const subtitle =
    location.status === 'locating'
      ? 'Allow location access to name the city or municipality you are in.'
      : nearest && location.coords
        ? `Near ${nearest.name}, ${nearest.province}. ${formatCoordinates(location.coords)}`
        : location.status === 'denied'
          ? 'Location is off. Search a city or municipality, or allow location access and reload.'
          : 'Location is unavailable. Search a city or municipality to move the map.'

  function resetPinDraft() {
    setAddingPin(false)
    setDraftPin(null)
    setPinTitle('')
    setPinDetails('')
    setPinFormError(null)
    setSavingPin(false)
  }

  async function savePin() {
    if (!draftPin) {
      setPinFormError('Click the map to place the pin.')
      return
    }

    setSavingPin(true)
    setPinFormError(null)
    try {
      const pin = await addPin({
        title: pinTitle,
        details: pinDetails,
        lat: draftPin.lat,
        lng: draftPin.lng,
      })
      resetPinDraft()
      setSelectedPinId(pin.id)
      setSelectedId(null)
    } catch (error) {
      setSavingPin(false)
      setPinFormError(error instanceof Error ? error.message : 'Could not save the pin.')
    }
  }

  if (!location.coords) {
    const gateTitle =
      location.status === 'locating'
        ? 'Finding your location'
        : location.status === 'denied'
          ? 'Location is off'
          : location.status === 'unavailable'
            ? 'Location is unavailable'
            : 'Allow your location'
    const gateCopy =
      location.status === 'locating'
        ? 'Waiting for the browser to share your current area.'
        : location.status === 'denied'
          ? 'Allow location for this site, then try again. The map opens only after your area is known.'
          : location.status === 'unavailable'
            ? 'This browser could not read your location. Try again from a browser that can share location.'
            : 'TekaTeka asks for your location first. After that, the map stays on your current area.'

    return (
      <div className="app-shell">
        <header className="topbar">
          <a className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="28" height="28">
                <circle cx="16" cy="16" r="15" fill="#1f8a4c" />
                <path
                  d="M16 7.5c-3.4 0-6.1 2.6-6.1 5.9 0 4.4 6.1 11.1 6.1 11.1s6.1-6.7 6.1-11.1c0-3.3-2.7-5.9-6.1-5.9zm0 8.1a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"
                  fill="#fff"
                />
              </svg>
            </span>
            TekaTeka
          </a>
          <p className="topbar-note">Philippines map</p>
        </header>
        <main className="location-gate">
          <h1>{gateTitle}</h1>
          <p>{gateCopy}</p>
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              location.requestLocation()
            }}
            disabled={location.status === 'locating'}
          >
            {location.status === 'locating' ? 'Waiting for location…' : 'Use my location'}
          </button>
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28">
              <circle cx="16" cy="16" r="15" fill="#1f8a4c" />
              <path
                d="M16 7.5c-3.4 0-6.1 2.6-6.1 5.9 0 4.4 6.1 11.1 6.1 11.1s6.1-6.7 6.1-11.1c0-3.3-2.7-5.9-6.1-5.9zm0 8.1a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"
                fill="#fff"
              />
            </svg>
          </span>
          TekaTeka
        </a>
        <p className="topbar-note">Philippines map</p>
      </header>

      <div className="workspace">
        <aside className="side-panel" aria-label="Your location">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <span>Home</span>
            <span aria-hidden="true">/</span>
            <span>Your location</span>
          </nav>

          <h1>{title}</h1>
          <p className="lede">{subtitle}</p>

          <div className="pin-toolbar">
            <h2 className="list-heading">Map pins</h2>
            {addingPin ? (
              <button type="button" className="text-button" onClick={resetPinDraft}>
                Cancel
              </button>
            ) : (
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setAddingPin(true)
                  setSelectedPinId(null)
                  setPinFormError(null)
                }}
              >
                Add pin
              </button>
            )}
          </div>

          {addingPin ? (
            <form
              className="pin-form"
              onSubmit={(event) => {
                event.preventDefault()
                void savePin()
              }}
            >
              <p className="pin-hint">
                {draftPin
                  ? 'Pin placed. Add a title and details, then save.'
                  : 'Click the map to place a pin for a place or note.'}
              </p>
              <label>
                Title
                <input
                  value={pinTitle}
                  maxLength={80}
                  onChange={(event) => setPinTitle(event.target.value)}
                />
              </label>
              <label>
                Details
                <textarea
                  value={pinDetails}
                  maxLength={500}
                  rows={3}
                  onChange={(event) => setPinDetails(event.target.value)}
                />
              </label>
              {pinFormError ? <p className="form-error">{pinFormError}</p> : null}
              <button type="submit" className="primary-button" disabled={savingPin}>
                {savingPin ? 'Saving…' : 'Save pin'}
              </button>
            </form>
          ) : null}

          {pinsError ? <p className="form-error">{pinsError}</p> : null}

          {areaPins.length === 0 && !addingPin ? (
            <p className="empty">No pins yet. Add a place or note for others to see.</p>
          ) : (
            <ul className="place-list pin-list">
              {areaPins.map((pin) => (
                <li key={pin.id}>
                  <button
                    type="button"
                    className={pin.id === selectedPinId ? 'place is-selected' : 'place'}
                    onClick={() => {
                      setSelectedPinId(pin.id)
                      setSelectedId(null)
                    }}
                  >
                    <span className="place-name">{pin.title}</span>
                    <span className="place-meta">{pin.details}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <h2 className="list-heading cities-heading">
            {query.trim()
              ? 'Search results'
              : location.coords
                ? 'Nearby cities'
                : 'Cities'}
          </h2>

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
              onChange={(event) => {
                setQuery(event.target.value)
                setPage(1)
              }}
            />
          </label>

          {visiblePlaces.length === 0 ? (
            <p className="empty">No cities match that search.</p>
          ) : (
            <ul className="place-list">
              {visiblePlaces.map((place) => {
                const selected = place.id === selectedId
                return (
                  <li key={place.id}>
                    <button
                      type="button"
                      className={selected ? 'place is-selected' : 'place'}
                      onClick={() => {
                        setSelectedId(place.id)
                        setSelectedPinId(null)
                      }}
                    >
                      <span className="place-name">{place.name}</span>
                      <span className="place-meta">
                        {place.province}
                        {place.distanceKm != null
                          ? ` · ${formatDistance(place.distanceKm)}`
                          : ''}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          {places.length > PAGE_SIZE ? (
            <nav className="pager" aria-label="Nearby cities pages">
              <button
                type="button"
                className="pager-step"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {pageWindow(currentPage, pageCount).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={
                    pageNumber === currentPage ? 'pager-page is-active' : 'pager-page'
                  }
                  onClick={() => setPage(pageNumber)}
                  aria-current={pageNumber === currentPage ? 'page' : undefined}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                className="pager-step"
                onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                disabled={currentPage === pageCount}
                aria-label="Next page"
              >
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </nav>
          ) : null}
        </aside>

        <section className="map-panel" aria-label="Philippines basemap">
          <Suspense fallback={<div className="map-fallback">Loading Philippines map…</div>}>
            <PhBasemap
              userLocation={location.coords}
              selectedPlace={
                selectedPlace
                  ? { lat: selectedPlace.lat, lng: selectedPlace.lng }
                  : null
              }
              pins={areaPins}
              draftPin={draftPin}
              addingPin={addingPin}
              selectedPinId={selectedPinId}
              onMapClick={(coords) => {
                setDraftPin(coords)
                setPinFormError(null)
              }}
              onPinSelect={(id) => {
                setSelectedPinId(id)
                setSelectedId(null)
              }}
            />
          </Suspense>
        </section>
      </div>
    </div>
  )
}

export default App
