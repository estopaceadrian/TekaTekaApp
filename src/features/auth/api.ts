import type { PublicUser } from './types'

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

async function send(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, { credentials: 'include', ...init })
}

export async function fetchMe(): Promise<PublicUser | null> {
  const response = await send('/api/auth/me')
  if (!response.ok) return null
  const body = (await response.json()) as { user: PublicUser | null }
  if (!body.user) return null
  return { ...body.user, badges: body.user.badges ?? [] }
}

export async function login(username: string, password: string): Promise<PublicUser> {
  const response = await send('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const body = (await response.json()) as { user?: PublicUser; error?: string }
  if (!response.ok) throw new Error(body.error ?? 'Could not log in.')
  if (!body.user) throw new Error('Could not log in.')
  return { ...body.user, badges: body.user.badges ?? [] }
}

export async function register(username: string, password: string): Promise<PublicUser> {
  const response = await send('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const body = (await response.json()) as { user?: PublicUser; error?: string }
  if (!response.ok) throw new Error(body.error ?? 'Could not register.')
  if (!body.user) throw new Error('Could not register.')
  return { ...body.user, badges: body.user.badges ?? [] }
}

export async function logout(): Promise<void> {
  await send('/api/auth/logout', { method: 'POST' })
}