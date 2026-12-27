import { useCallback, useEffect, useState } from 'react'
import { fetchMe, login as loginRequest, logout as logoutRequest, register as registerRequest } from './api'
import type { PublicUser } from './types'

export function useAuth() {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    void fetchMe()
      .then((next) => {
        if (!cancelled) setUser(next)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const next = await loginRequest(username, password)
    setUser(next)
    return next
  }, [])

  const register = useCallback(async (username: string, password: string) => {
    const next = await registerRequest(username, password)
    setUser(next)
    return next
  }, [])

  const logout = useCallback(async () => {
    await logoutRequest()
    setUser(null)
  }, [])

  const refresh = useCallback(async () => {
    const next = await fetchMe()
    setUser(next)
    return next
  }, [])

  const applyPoints = useCallback((points: number) => {
    setUser((current) => (current ? { ...current, points } : current))
  }, [])

  const syncUser = useCallback(async () => {
    const next = await fetchMe()
    setUser(next)
    return next
  }, [])

  return { user, loading, login, register, logout, refresh, applyPoints, syncUser }
}