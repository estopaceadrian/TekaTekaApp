import { AppHeader } from '../../components/AppHeader'
import type { PublicUser } from '../auth'
import type { LocationStatus } from './useGeolocation'

type LocationGateProps = {
  status: LocationStatus
  user?: PublicUser | null
  onRequestLocation: () => void
  onLogout?: () => void
}

function inAppBrowserName(userAgent: string): string | null {
  if (/FBAN|FBAV|FB_IAB/i.test(userAgent)) return 'Facebook'
  if (/Instagram/i.test(userAgent)) return 'Instagram'
  if (/TikTok|BytedanceWebview/i.test(userAgent)) return 'TikTok'
  if (/\bLine\//i.test(userAgent)) return 'LINE'
  if (/Viber/i.test(userAgent)) return 'Viber'
  return null
}

function deviceHelp(userAgent: string): string {
  if (/iPhone|iPad|iPod/i.test(userAgent)) {
    return 'On iPhone, open Settings, then Safari or this browser, and allow Location.'
  }
  if (/Android/i.test(userAgent)) {
    return 'On Android, open the browser site settings and allow Location for TekaTeka.'
  }
  return 'Allow location in the browser site settings, then try again.'
}

export function LocationGate({
  status,
  user = null,
  onRequestLocation,
  onLogout,
}: LocationGateProps) {
  const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent
  const inApp = inAppBrowserName(userAgent)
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
          : 'Allow location to open the map on your current area. Then open a nearby pin, or add one.'

  return (
    <div className="app-shell">
      <AppHeader user={user} onLogout={onLogout} />
      <main className="location-gate">
        <span className="location-gate-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="48" height="48">
            <circle cx="16" cy="16" r="15" fill="#1f8a4c" />
            <path
              d="M16 7.5c-3.4 0-6.1 2.6-6.1 5.9 0 4.4 6.1 11.1 6.1 11.1s6.1-6.7 6.1-11.1c0-3.3-2.7-5.9-6.1-5.9zm0 8.1a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"
              fill="#fff"
            />
          </svg>
        </span>
        <h1>{title}</h1>
        <p>{copy}</p>
        {status === 'denied' || status === 'unavailable' ? (
          <>
            <p>{deviceHelp(userAgent)}</p>
            {inApp ? (
              <p>
                {inApp} in-app browsers often block location. Open this page in Safari or Chrome,
                then allow location.
              </p>
            ) : (
              <p>
                If this page opened inside Facebook, Instagram, TikTok, LINE, or Viber, open it in
                Safari or Chrome first.
              </p>
            )}
          </>
        ) : null}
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
