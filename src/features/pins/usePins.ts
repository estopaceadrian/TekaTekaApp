import { useCallback, useEffect, useRef, useState } from 'react'
import { CURRENT_AREA_RADIUS_KM, type Coordinates } from '../location'
import { createPin, fetchPinChangelog, fetchPins, uploadPinImage } from './api'
import { collapsePins } from './duplicates'
import type { CreatedPin, NewPin, PinChangelogEntry, SharedPin } from './types'

const POLL_MS = 15000

type PendingUpload = {
  pin: SharedPin
  uploadToken: string
}

function withoutToken(pin: CreatedPin): {
  pin: SharedPin
  points?: number
  pointsEarned?: number
} {
  const { uploadToken: _uploadToken, pointsEarned, points, ...shared } = pin
  return { pin: shared, points, pointsEarned }
}

export function usePins(origin: Coordinates | null, live = true) {
  const [pins, setPins] = useState<SharedPin[]>([])
  const [changelog, setChangelog] = useState<PinChangelogEntry[]>([])
  const [error, setError] = useState<string | null>(null)
  const [pendingPin, setPendingPin] = useState<SharedPin | null>(null)
  const pendingUpload = useRef<PendingUpload | null>(null)
  const lat = origin?.lat
  const lng = origin?.lng

  useEffect(() => {
    if (lat == null || lng == null || !live) return

    const areaLat = lat
    const areaLng = lng
    let cancelled = false

    async function load() {
      try {
        const area = {
          lat: areaLat,
          lng: areaLng,
          radiusKm: CURRENT_AREA_RADIUS_KM,
        }
        const [next, nextChangelog] = await Promise.all([
          fetchPins(area),
          fetchPinChangelog(area),
        ])
        if (!cancelled) {
          setPins(collapsePins(next))
          setChangelog(nextChangelog)
          setError(null)
        }
      } catch {
        if (!cancelled) {
          setError('Could not load pins.')
        }
      }
    }

    void load()
    let timer = 0
    function startPolling() {
      window.clearInterval(timer)
      if (document.hidden) return
      timer = window.setInterval(() => {
        void load()
      }, POLL_MS)
    }
    function onVisibility() {
      if (document.hidden) {
        window.clearInterval(timer)
        return
      }
      void load()
      startPolling()
    }
    startPolling()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [lat, lng, live])

  const rememberPin = useCallback((pin: SharedPin) => {
    setPins((current) => collapsePins([pin, ...current.filter((item) => item.id !== pin.id)]))
  }, [])

  const dropPin = useCallback((id: string) => {
    setPins((current) => current.filter((item) => item.id !== id))
  }, [])

  const reloadPins = useCallback(async () => {
    if (lat == null || lng == null) return
    const area = { lat, lng, radiusKm: CURRENT_AREA_RADIUS_KM }
    const [next, nextChangelog] = await Promise.all([fetchPins(area), fetchPinChangelog(area)])
    setPins(collapsePins(next))
    setChangelog(nextChangelog)
  }, [lat, lng])

  const clearPendingUpload = useCallback(() => {
    pendingUpload.current = null
    setPendingPin(null)
  }, [])

  const addPin = useCallback(
    async (input: NewPin, image?: File | null) => {
      const pending = pendingUpload.current
      if (pending) {
        const pin = image
          ? await uploadPinImage(pending.pin.id, image, pending.uploadToken)
          : pending.pin
        pendingUpload.current = null
        setPendingPin(null)
        rememberPin(pin)
        return { pin, points: undefined, pointsEarned: undefined }
      }

      const created = await createPin(input)
      const { pin, points, pointsEarned } = withoutToken(created)
      rememberPin(pin)

      if (!image) return { pin, points, pointsEarned }

      try {
        const uploaded = await uploadPinImage(pin.id, image, created.uploadToken)
        rememberPin(uploaded)
        return { pin: uploaded, points, pointsEarned }
      } catch (uploadError) {
        pendingUpload.current = { pin, uploadToken: created.uploadToken }
        setPendingPin(pin)
        throw uploadError
      }
    },
    [rememberPin],
  )

  return {
    pins: origin ? pins : [],
    changelog: origin ? changelog : [],
    error,
    addPin,
    pendingPin,
    clearPendingUpload,
    rememberPin,
    dropPin,
    reloadPins,
  }
}
