import { manilaWeekBucket } from './weekBucket.ts'

export function manilaWeekWindow(at: Date = new Date()) {
  const bucket = manilaWeekBucket(at)
  const startMs = Date.parse(`${bucket}T06:00:00+08:00`)
  const endMs = startMs + 7 * 86_400_000
  return {
    bucket,
    startIso: new Date(startMs).toISOString(),
    endIso: new Date(endMs).toISOString(),
  }
}