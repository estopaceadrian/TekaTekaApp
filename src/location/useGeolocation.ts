import { useCallback, useEffect, useState } from 'react'
import type { Coordinates } from './places'

export type LocationStatus =
  | 'idle'
  | 'locating'
  | 'ready'
  | 'denied'
  | 'unavailable'

export type GeolocationState = {
  status: LocationStatus
  coords: Coordinates | null
  requestLocation: () => void
}

const STORAGE_KEY = 'tekateka:last-location'

function readCachedLocation(): Coordinates | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Coordinates>
    if (typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
      return { lat: parsed.lat, lng: parsed.lng }
    }
  } catch {
    return null
  }
  return null
}

function writeCachedLocation(coords: Coordinates) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(coords))
  } catch {
    // Ignore quota or private-mode write failures.
  }
}

function initialState(): Omit<GeolocationState, 'requestLocation'> {
  const cached = typeof sessionStorage === 'undefined' ? null : readCachedLocation()
  if (cached) {
    return { status: 'ready', coords: cached }
  }
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return { status: 'unavailable', coords: null }
  }
  return { status: 'idle', coords: null }
}

export function useGeolocation(): GeolocationState {
  const [state, setState] = useState(initialState)

  const readLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ status: 'unavailable', coords: null })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        writeCachedLocation(coords)
        setState({ status: 'ready', coords })
      },
      (error) => {
        setState((current) => {
          if (current.coords) {
            return { status: 'ready', coords: current.coords }
          }
          return {
            status:
              error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable',
            coords: null,
          }
        })
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60_000,
      },
    )
  }, [])

  const requestLocation = useCallback(() => {
    setState((current) => ({
      status: current.coords ? current.status : 'locating',
      coords: current.coords,
    }))
    readLocation()
  }, [readLocation])

  useEffect(() => {
    if (!navigator.geolocation) return

    const refreshIfAllowed = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          writeCachedLocation(coords)
          setState({ status: 'ready', coords })
        },
        (error) => {
          setState((current) => {
            if (current.coords) {
              return { status: 'ready', coords: current.coords }
            }
            return {
              status:
                error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable',
              coords: null,
            }
          })
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 60_000,
        },
      )
    }

    if (readCachedLocation()) {
      refreshIfAllowed()
      return
    }

    if (!navigator.permissions?.query) return

    void navigator.permissions
      .query({ name: 'geolocation' })
      .then((result) => {
        if (result.state === 'granted') {
          refreshIfAllowed()
        }
      })
      .catch(() => {
        // Permission status is optional. The ask screen still works.
      })
  }, [])

  return { ...state, requestLocation }
}
