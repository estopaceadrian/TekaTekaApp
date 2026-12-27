import { useCallback, useEffect, useState } from 'react'
import { CURRENT_AREA_RADIUS_KM, type Coordinates } from '../location'
import { createPin, fetchPins, uploadPinImage } from './api'
import { collapsePins } from './duplicates'
import type { NewPin, SharedPin } from './types'

const POLL_MS = 15000

export function usePins(origin: Coordinates | null) {
  const [pins, setPins] = useState<SharedPin[]>([])
  const [error, setError] = useState<string | null>(null)
  const lat = origin?.lat
  const lng = origin?.lng

  useEffect(() => {
    if (lat == null || lng == null) return

    const areaLat = lat
    const areaLng = lng
    let cancelled = false

    async function load() {
      try {
        const next = await fetchPins({
          lat: areaLat,
          lng: areaLng,
          radiusKm: CURRENT_AREA_RADIUS_KM,
        })
        if (!cancelled) {
          setPins(collapsePins(next))
          setError(null)
        }
      } catch {
        if (!cancelled) {
          setError('Could not load pins.')
        }
      }
    }

    void load()
    const timer = window.setInterval(() => {
      void load()
    }, POLL_MS)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [lat, lng])

  const addPin = useCallback(async (input: NewPin, image?: File | null) => {
    const created = await createPin(input)
    const pin = image ? await uploadPinImage(created.id, image) : created
    setPins((current) => collapsePins([pin, ...current.filter((item) => item.id !== pin.id)]))
    return pin
  }, [])

  return { pins: origin ? pins : [], error, addPin }
}
