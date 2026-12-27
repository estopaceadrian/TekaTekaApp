import { lazy, Suspense, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { LocationGate } from './components/LocationGate'
import { LocationPanel } from './components/LocationPanel'
import type { PhPlace } from './data/phPlaces'
import { nearestPlace, type Coordinates } from './location/places'
import { useGeolocation } from './location/useGeolocation'
import { usePins } from './pins/usePins'
import './App.css'

const PhBasemap = lazy(() => import('./map/PhBasemap'))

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

  return (
    <div className="app-shell">
      <AppHeader />

      <div className="workspace">
        <aside
          className={panelExpanded || addingPin ? 'side-panel is-expanded' : 'side-panel'}
          aria-label="Your location"
        >
          <LocationPanel
            nearest={nearest}
            origin={location.coords}
            pins={pins}
            pinsError={pinsError}
            adding={addingPin}
            draftPin={draftPin}
            selectedPlaceId={selectedPlace?.id ?? null}
            selectedPinId={selectedPinId}
            expanded={panelExpanded || addingPin}
            onToggleExpanded={() => {
              if (addingPin) {
                setAddingPin(false)
                setDraftPin(null)
              }
              setPanelExpanded((open) => !open)
            }}
            onStartAdd={() => {
              setAddingPin(true)
              setSelectedPinId(null)
              setPanelExpanded(true)
            }}
            onCancelAdd={() => {
              setAddingPin(false)
              setDraftPin(null)
            }}
            onSavePin={async (input, image) => {
              const pin = await addPin(input, image)
              setAddingPin(false)
              setDraftPin(null)
              setSelectedPinId(pin.id)
              setSelectedPlace(null)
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
              layoutKey={panelExpanded || addingPin ? 'expanded' : 'collapsed'}
              onMapClick={(coords) => {
                setDraftPin(coords)
              }}
              onPinSelect={(id) => {
                setSelectedPinId(id)
                setSelectedPlace(null)
              }}
            />
          </Suspense>
        </section>
      </div>
    </div>
  )
}

export default App
