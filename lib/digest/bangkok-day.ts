/**
 * Previous calendar day in Asia/Bangkok.
 * Thailand is UTC+7 all year, so midnight Bangkok is 17:00 UTC.
 */

const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

export type BangkokDay = {
  /** Start of the previous Bangkok day, inclusive. */
  start: Date
  /** Start of the current Bangkok day, exclusive. */
  end: Date
  /** Previous day as "Friday, 27 Nov 2026". */
  label: string
}

export function previousBangkokDay(now: Date = new Date()): BangkokDay {
  const shifted = new Date(now.getTime() + BANGKOK_OFFSET_MS)
  const startOfShiftedUtcDay = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
    0,
    0,
    0,
    0
  )
  const end = new Date(startOfShiftedUtcDay - BANGKOK_OFFSET_MS)
  const start = new Date(end.getTime() - DAY_MS)

  return {
    start,
    end,
    label: formatBangkokDate(start),
  }
}

export function formatBangkokDate(date: Date): string {
  const parts = bangkokParts(date, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return `${word(parts, 'weekday')}, ${word(parts, 'day')} ${word(parts, 'month')} ${word(parts, 'year')}`
}

export function formatBangkokDateTime(date: Date): string {
  const parts = bangkokParts(date, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  return `${word(parts, 'day')} ${word(parts, 'month')} ${word(parts, 'year')}, ${word(parts, 'hour')}:${word(parts, 'minute')} BKK`
}

function bangkokParts(
  date: Date,
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormatPart[] {
  return new Intl.DateTimeFormat('en-GB', {
    ...options,
    timeZone: 'Asia/Bangkok',
  }).formatToParts(date)
}

function word(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string {
  const value = parts.find((part) => part.type === type)?.value ?? ''
  return value.replace(/[^A-Za-z0-9]/g, '')
}
