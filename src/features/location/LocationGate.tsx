import { AppHeader } from '../../components/AppHeader'
import type { LocationStatus } from './useGeolocation'

type LocationGateProps = {
  status: LocationStatus
  onRequestLocation: () => void
}

export function LocationGate({ status, onRequestLocation }: LocationGateProps) {
  const title =
    status === 'locating'
      ? 'Finding your location'
      : status === 'denied'
        ? 'Location is off'
        : status === 'unavailable'
          ? 'Location is unavailable'
          : 'Allow your location'
  const copy =
    status === 'locating'
      ? 'Waiting for the browser to share your current area.'
      : status === 'denied'
        ? 'Allow location for this site, then try again. The map opens only after your area is known.'
        : status === 'unavailable'
          ? 'This browser could not read your location. Try again from a browser that can share location.'
          : 'TekaTeka asks for your location first. After that, the map stays on your current area.'

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="location-gate">
        <h1>{title}</h1>
        <p>{copy}</p>
        <button
          type="button"
          className="primary-button"
          onClick={onRequestLocation}
          disabled={status === 'locating'}
        >
          {status === 'locating' ? 'Waiting for location…' : 'Use my location'}
        </button>
      </main>
    </div>
  )
}
