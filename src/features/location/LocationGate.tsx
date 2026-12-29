import { AppHeader } from '../../components/AppHeader'
import type { LocationStatus } from './useGeolocation'

type LocationGateProps = {
  status: LocationStatus
  onRequestLocation: () => void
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

export function LocationGate({ status, onRequestLocation }: LocationGateProps) {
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
          : 'Allow location to open the map on your current area. After that you can browse nearby pins, or log in to add one.'

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="location-gate">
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
