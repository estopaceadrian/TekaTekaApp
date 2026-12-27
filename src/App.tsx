import { lazy, Suspense, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import type { PhPlace } from './data/phPlaces'
import {
  LocationGate,
  LocationPanel,
  nearestPlace,
  useGeolocation,
  type Coordinates,
} from './features/location'
import { usePins, type NewPin } from './features/pins'
import './App.css'

const PhBasemap = lazy(() => import('./features/map'))

function App() {
  const location = useGeolocation()
  const { pins, error: pinsError, addPin } = usePins(location.coords)
  const [selectedPlace, setSelectedPlace] = useState<PhPlace | null>(null)
  const [addingPin, setAddingPin] = useState(false)
  const [draftPin, setDraftPin] = useState<Coordinates | null>(null)
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  const [panelExpanded, setPanelExpanded] = useState(
    () => typeof window === 'undefined' || window.innerWidth > 860,
  )

  if (!location.coords) {
    return (
      <LocationGate
        status={location.status}
        onRequestLocation={location.requestLocation}
      />
    )
  }

  const nearest = nearestPlace(location.coords)

  async function savePin(input: NewPin, image: File | null) {
    const pin = await addPin(input, image)
    setAddingPin(false)
    setDraftPin(null)
    setSelectedPinId(pin.id)
    setSelectedPlace(null)
  }

  return (
    <div className="app-shell">
      <AppHeader />

      <div className="workspace">
        <aside
          className={panelExpanded ? 'side-panel is-expanded' : 'side-panel'}
          aria-label="Your location"
        >
          <LocationPanel
            nearest={nearest}
            origin={location.coords}
            pins={pins}
            pinsError={pinsError}
            adding={addingPin}
            selectedPlaceId={selectedPlace?.id ?? null}
            selectedPinId={selectedPinId}
            expanded={panelExpanded}
            onToggleExpanded={() => {
              setPanelExpanded((open) => !open)
            }}
            onStartAdd={() => {
              setAddingPin(true)
              setSelectedPinId(null)
            }}
            onCancelAdd={() => {
              setAddingPin(false)
              setDraftPin(null)
            }}
            onSelectPlace={(place) => {
              setSelectedPlace(place)
              setSelectedPinId(null)
            }}
            onSelectPin={(id) => {
              setSelectedPinId(id)
              setSelectedPlace(null)
            }}
          />
        </aside>

        <section className="map-panel" aria-label="Philippines basemap">
          <Suspense fallback={<div className="map-fallback">Loading Philippines map…</div>}>
            <PhBasemap
              userLocation={location.coords}
              userAccuracyMeters={location.accuracyMeters}
              selectedPlace={
                selectedPlace
                  ? { lat: selectedPlace.lat, lng: selectedPlace.lng }
                  : null
              }
              pins={pins}
              draftPin={draftPin}
              addingPin={addingPin}
              selectedPinId={selectedPinId}
              layoutKey={panelExpanded ? 'expanded' : 'collapsed'}
              onMapClick={(coords) => {
                setDraftPin(coords)
              }}
              onPinSelect={(id) => {
                setSelectedPinId(id)
                setSelectedPlace(null)
              }}
              onPinClear={() => {
                setSelectedPinId(null)
              }}
              onStartAdd={() => {
                setAddingPin(true)
                setSelectedPinId(null)
              }}
              onCancelAdd={() => {
                setAddingPin(false)
                setDraftPin(null)
              }}
              onSavePin={savePin}
            />
          </Suspense>
        </section>
      </div>
    </div>
  )
}

export default App
