import { addMonths, endOfMonth, format, isValid, parse, startOfMonth } from 'date-fns'

// Dates travel as plain 'YYYY-MM-DD' strings: they sort correctly as text,
// match Postgres `date` columns and avoid time-zone surprises.

export const DATE_FORMAT = 'yyyy-MM-dd'
export const MONTH_FORMAT = 'yyyy-MM'

export function toDateString(date: Date): string {
  return format(date, DATE_FORMAT)
}

export function todayString(): string {
  return toDateString(new Date())
}

export function currentMonth(): string {
  return format(new Date(), MONTH_FORMAT)
}

/** '2026-12' → Date (1 Dec 2026). Falls back to this month for bad input. */
export function parseMonth(month: string | null | undefined): Date {
  const parsed = month ? parse(month, MONTH_FORMAT, new Date()) : new Date()
  return isValid(parsed) ? startOfMonth(parsed) : startOfMonth(new Date())
}

/** '2026-12' → { from: '2026-12-01', to: '2026-12-31' } */
export function monthRange(month: string): { from: string; to: string } {
  const start = parseMonth(month)
  return { from: toDateString(start), to: toDateString(endOfMonth(start)) }
}

/** shiftMonth('2026-12', -1) → '2026-11' */
export function shiftMonth(month: string, by: number): string {
  return format(addMonths(parseMonth(month), by), MONTH_FORMAT)
}

/** '2026-12' → 'December 2026' */
export function monthLabel(month: string): string {
  return format(parseMonth(month), 'MMMM yyyy')
}

/** '2026-12-06' → 'Sun, 6 Dec' */
export function dayLabel(date: string): string {
  return format(parse(date, DATE_FORMAT, new Date()), 'EEE, d MMM')
}
