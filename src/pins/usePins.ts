import { useCallback, useEffect, useState } from 'react'
import { createPin, fetchPins } from './api'
import type { NewPin, SharedPin } from './types'

export function usePins() {
  const [pins, setPins] = useState<SharedPin[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const next = await fetchPins()
        if (!cancelled) {
          setPins(next)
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
    }, 4000)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [])

  const addPin = useCallback(async (input: NewPin) => {
    const pin = await createPin(input)
    setPins((current) => [pin, ...current.filter((item) => item.id !== pin.id)])
    return pin
  }, [])

  return { pins, error, addPin }
}
