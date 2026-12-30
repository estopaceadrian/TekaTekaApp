import {
  API_RETRY_BASE_MS,
  API_RETRY_MAX,
  API_TIMEOUT_MS,
  CIRCUIT_FAILURES,
  CIRCUIT_OPEN_MS,
} from '../../shared/config.ts'
import { createCircuitBreaker } from './circuit'
import { retryDelayMs, wait } from './retry'

const API_BASE = import.meta.env.VITE_API_BASE ?? ''
const breaker = createCircuitBreaker(CIRCUIT_FAILURES, CIRCUIT_OPEN_MS)

export type ApiFetchInit = RequestInit & {
  timeoutMs?: number
  retry?: boolean
  idempotencyKey?: string
}

export function newRequestKey(): string {
  return crypto.randomUUID()
}

function retryableStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504
}

export async function apiFetch(path: string, init: ApiFetchInit = {}): Promise<Response> {
  const method = (init.method ?? 'GET').toUpperCase()
  const retry = init.retry ?? (method === 'GET' || Boolean(init.idempotencyKey))
  const attempts = retry ? API_RETRY_MAX : 1
  const timeoutMs = init.timeoutMs ?? API_TIMEOUT_MS
  const headers = new Headers(init.headers)
  if (init.idempotencyKey) headers.set('Idempotency-Key', init.idempotencyKey)
  const requestInit: RequestInit = {
    method: init.method,
    body: init.body,
    cache: init.cache,
    credentials: init.credentials,
    integrity: init.integrity,
    keepalive: init.keepalive,
    mode: init.mode,
    redirect: init.redirect,
    referrer: init.referrer,
    referrerPolicy: init.referrerPolicy,
  }

  let lastError: Error | null = null

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (!breaker.allow()) {
      throw new Error('The pins API is busy. Try again in a moment.')
    }

    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetch(`${API_BASE}${path}`, {
        ...requestInit,
        credentials: 'include',
        headers,
        signal: controller.signal,
      })
      if (retryableStatus(response.status) && attempt < attempts - 1) {
        breaker.fail()
        await wait(retryDelayMs(attempt, API_RETRY_BASE_MS))
        continue
      }
      if (response.status >= 500) breaker.fail()
      else breaker.succeed()
      return response
    } catch (error) {
      breaker.fail()
      lastError =
        error instanceof Error && error.name === 'AbortError'
          ? new Error('The pins API took too long.')
          : new Error('Could not reach the pins API. Start it with npm run dev.')
      if (attempt < attempts - 1) {
        await wait(retryDelayMs(attempt, API_RETRY_BASE_MS))
        continue
      }
    } finally {
      window.clearTimeout(timer)
    }
  }

  throw lastError ?? new Error('Could not reach the pins API. Start it with npm run dev.')
}
