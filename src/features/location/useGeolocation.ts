import { useCallback, useEffect, useState } from 'react'
import { cartesianDistanceMeters } from '../../../shared/pins/duplicates'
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
  accuracyMeters: number | null
  requestLocation: () => void
}

const STORAGE_KEY = 'tekateka:last-location'
const MOVE_THRESHOLD_M = 50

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
    return { status: 'ready', coords: cached, accuracyMeters: null }
  }
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return { status: 'unavailable', coords: null, accuracyMeters: null }
  }
  return { status: 'idle', coords: null, accuracyMeters: null }
}

function readPosition(position: GeolocationPosition): {
  coords: Coordinates
  accuracyMeters: number | null
} {
  return {
    coords: {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
    },
    accuracyMeters: Number.isFinite(position.coords.accuracy)
      ? position.coords.accuracy
      : null,
  }
}

export function useGeolocation(): GeolocationState {
  const [state, setState] = useState(initialState)
  const [watching, setWatching] = useState(
    () => typeof sessionStorage !== 'undefined' && readCachedLocation() != null,
  )

  const applyPosition = useCallback((position: GeolocationPosition) => {
    const next = readPosition(position)
    setState((current) => {
      if (
        current.coords &&
        cartesianDistanceMeters(current.coords, next.coords) < MOVE_THRESHOLD_M
      ) {
        return {
          status: 'ready',
          coords: current.coords,
          accuracyMeters: next.accuracyMeters ?? current.accuracyMeters,
        }
      }

      writeCachedLocation(next.coords)
      return { status: 'ready', ...next }
    })
    setWatching(true)
  }, [])

  const applyError = useCallback((error: GeolocationPositionError) => {
    setState((current) => {
      if (current.coords) {
        return {
          status: 'ready',
          coords: current.coords,
          accuracyMeters: current.accuracyMeters,
        }
      }
      return {
        status: error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable',
        coords: null,
        accuracyMeters: null,
      }
    })
  }, [])

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ status: 'unavailable', coords: null, accuracyMeters: null })
      return
    }

    setState((current) => ({
      status: current.coords ? current.status : 'locating',
      coords: current.coords,
      accuracyMeters: current.accuracyMeters,
    }))
    setWatching(true)
    navigator.geolocation.getCurrentPosition(applyPosition, applyError, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 0,
    })
  }, [applyError, applyPosition])

  useEffect(() => {
    if (!navigator.geolocation) return

    if (watching) {
      const watchId = navigator.geolocation.watchPosition(applyPosition, applyError, {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      })
      return () => navigator.geolocation.clearWatch(watchId)
    }

    if (!navigator.permissions?.query) return

    void navigator.permissions
      .query({ name: 'geolocation' })
      .then((result) => {
        if (result.state === 'granted') {
          setWatching(true)
        }
      })
      .catch(() => {
        // Permission status is optional. The ask screen still works.
      })
  }, [applyError, applyPosition, watching])

  return { ...state, requestLocation }
}
