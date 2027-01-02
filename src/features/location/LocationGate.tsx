import type { PublicUser } from '../auth'
import type { LocationStatus } from './useGeolocation'

type LocationGateProps = {
  status: LocationStatus
  user?: PublicUser | null
  onRequestLocation: () => void
  onBrowseMetroManila: () => void
  onLogout?: () => void
  onLogin?: () => void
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

function PinMark() {
  return (
    <span className="brand-mark stitch-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18">
        <path
          d="M12 3.2c-3.1 0-5.6 2.4-5.6 5.4 0 4 5.6 10.2 5.6 10.2s5.6-6.2 5.6-10.2c0-3-2.5-5.4-5.6-5.4zm0 7.4a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"
          fill="currentColor"
        />
      </svg>
    </span>
  )
}

function MapBackdrop() {
  return (
    <div className="location-gate-map" aria-hidden="true">
      <svg viewBox="0 0 390 884" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="390" height="884" fill="#EAF7EF" />
        <path
          d="M-20 220 C80 250, 160 180, 260 215 C330 240, 370 205, 420 225"
          stroke="#9DF0F4"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path d="M295 -10 L235 890" stroke="#D9E6DE" strokeWidth="14" />
        <path d="M-10 470 L400 390" stroke="#D9E6DE" strokeWidth="10" />
        <path d="M85 380 L255 560" stroke="#D9E6DE" strokeWidth="12" />
        <path d="M60 120 L130 890" stroke="#DEEBE3" strokeWidth="8" />
        <rect x="115" y="490" width="54" height="40" rx="8" fill="#C0FFD6" />
        <rect x="255" y="310" width="68" height="48" rx="8" fill="#C0FFD6" />
        <path
          d="M295 -10 L235 890"
          stroke="#84D8A6"
          strokeWidth="3"
          strokeDasharray="8 6"
        />
        <circle cx="268" cy="415" r="10" fill="#136F46" />
        <circle cx="142" cy="510" r="9" fill="#00696D" />
        <circle cx="96" cy="340" r="9" fill="#D97707" />
      </svg>
    </div>
  )
}

const LAYERS = [
  {
    id: 'route',
    title: 'Commute and jeepney routes',
    copy: 'Nearby stations and stops, when route data is available.',
    icon: 'bus',
  },
  {
    id: 'alert',
    title: 'Traffic and flood alerts',
    copy: 'Street advisories, when alert data is available.',
    icon: 'drop',
  },
  {
    id: 'spot',
    title: 'Local spots and kainan',
    copy: 'Nearby cities, markets, and pins in the current area.',
    icon: 'cafe',
  },
] as const

function LayerIcon({ name }: { name: (typeof LAYERS)[number]['icon'] }) {
  if (name === 'bus') {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M6 4h12a2 2 0 0 1 2 2v9a3 3 0 0 1-2 2.8V19a1 1 0 1 1-2 0v-1H8v1a1 1 0 1 1-2 0v-1.2A3 3 0 0 1 4 15V6a2 2 0 0 1 2-2zm1 3v4h10V7H7zm1.5 9.2a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zm7 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z"
          fill="currentColor"
        />
      </svg>
    )
  }
  if (name === 'drop') {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 3.2c.4 0 4.8 5.2 4.8 8.6A4.8 4.8 0 0 1 12 16.6 4.8 4.8 0 0 1 7.2 11.8C7.2 8.4 11.6 3.2 12 3.2z"
          fill="currentColor"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8zm12 1h1.5A2.5 2.5 0 0 1 21 11.5 2.5 2.5 0 0 1 18.5 14H17V9zM7 19h10v1.5H7V19z"
        fill="currentColor"
      />
    </svg>
  )
}

export function LocationGate({
  status,
  user = null,
  onRequestLocation,
  onBrowseMetroManila,
  onLogout,
  onLogin,
}: LocationGateProps) {
  const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent
  const inApp = inAppBrowserName(userAgent)
  const blocked = status === 'denied' || status === 'unavailable'
  const title =
    status === 'locating'
      ? 'Finding your location'
      : status === 'denied'
        ? 'Location is off'
        : status === 'unavailable'
          ? 'Location is unavailable'
          : 'Allow your location'
  const mobileTitle =
    status === 'idle' ? 'See your area before you head out' : title
  const copy =
    status === 'locating'
      ? 'Waiting for the browser to share your current area.'
      : status === 'denied'
        ? 'Allow location for this site, then try again. You can also browse Metro Manila.'
        : status === 'unavailable'
          ? 'This browser could not read your location. Try again, or browse Metro Manila.'
          : 'Allow your location to center TekaTeka on nearby routes, road alerts, and neighborhood spots.'

  return (
    <div className="app-shell location-gate-shell">
      <MapBackdrop />
      <header className="location-gate-header">
        <div className="location-gate-brand">
          <PinMark />
          <span>TekaTeka</span>
        </div>
        <div className="location-gate-header-actions">
          <span className="location-gate-chip">Philippines map</span>
          {user && onLogout ? (
            <button type="button" className="secondary-button" onClick={onLogout}>
              Log out
            </button>
          ) : onLogin ? (
            <button type="button" className="secondary-button" onClick={onLogin}>
              Log in
            </button>
          ) : null}
        </div>
      </header>
      <main className="location-gate">
        <article className="location-gate-card">
          <div className="location-gate-copy">
            <p className="location-gate-kicker">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  d="M12 3.5 14.2 9H20l-4.6 3.4 1.8 5.6L12 14.8 6.8 18l1.8-5.6L4 9h5.8L12 3.5z"
                  fill="currentColor"
                />
              </svg>
              Live local map
            </p>
            <h1 className="location-gate-title-desktop">{title}</h1>
            <h1 className="location-gate-title-mobile">{mobileTitle}</h1>
            <p>{copy}</p>
            {blocked ? (
              <>
                <p>{deviceHelp(userAgent)}</p>
                {inApp ? (
                  <p>
                    {inApp} in-app browsers often block location. Open this page in Safari or
                    Chrome, then allow location.
                  </p>
                ) : (
                  <p>
                    If this page opened inside Facebook, Instagram, TikTok, LINE, or Viber, open
                    it in Safari or Chrome first.
                  </p>
                )}
              </>
            ) : null}
          </div>
          <ul className="location-gate-layers">
            {LAYERS.map((layer) => (
              <li key={layer.id} className={`location-gate-layer is-${layer.id}`}>
                <span className="location-gate-layer-icon">
                  <LayerIcon name={layer.icon} />
                </span>
                <span>
                  <strong>{layer.title}</strong>
                  <span>{layer.copy}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="location-gate-actions">
            <button
              type="button"
              className="primary-button"
              onClick={onRequestLocation}
              disabled={status === 'locating'}
            >
              {status === 'locating' ? 'Waiting for location…' : 'Use my location'}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={onBrowseMetroManila}
              disabled={status === 'locating'}
            >
              Browse Metro Manila
            </button>
          </div>
        </article>
      </main>
    </div>
  )
}
