const WEEKDAY: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

/** Week id for Manila calendar weeks that start Tuesday 6:00. */
export function manilaWeekBucket(at: Date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: 'numeric',
      hour12: false,
      weekday: 'short',
    })
      .formatToParts(at)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  ) as Record<string, string>

  const year = Number(parts.year)
  const month = Number(parts.month)
  const day = Number(parts.day)
  const hour = Number(parts.hour)
  const dow = WEEKDAY[parts.weekday ?? ''] ?? 0

  let daysFromTuesday = (dow - 2 + 7) % 7
  if (daysFromTuesday === 0 && hour < 6) daysFromTuesday = 7

  const anchor = new Date(Date.UTC(year, month - 1, day - daysFromTuesday, 12))
  const y = anchor.getUTCFullYear()
  const m = String(anchor.getUTCMonth() + 1).padStart(2, '0')
  const d = String(anchor.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}