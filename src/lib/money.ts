// Money is stored as an INTEGER in the smallest unit (e.g. cents),
// because floats can't add up money exactly: 0.1 + 0.2 !== 0.3.

export const CURRENCY = import.meta.env.VITE_CURRENCY || 'MMK'
export const DECIMALS = Number(import.meta.env.VITE_CURRENCY_DECIMALS ?? 0)
const FACTOR = 10 ** DECIMALS

/** "1,250.5" → 125050 (when DECIMALS = 2). Returns null if not a positive number. */
export function parseAmount(input: string, decimals = DECIMALS): number | null {
  const cleaned = input.replace(/[,\s]/g, '')
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null
  const minor = Math.round(Number(cleaned) * 10 ** decimals)
  return minor > 0 ? minor : null
}

/** 125050 → "1250.50" — the value to put back into an <input>. */
export function amountToInput(minor: number, decimals = DECIMALS): string {
  return (minor / 10 ** decimals).toFixed(decimals)
}

const formatter = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: DECIMALS,
  maximumFractionDigits: DECIMALS,
})

const compactFormatter = new Intl.NumberFormat(undefined, {
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** 125050 → "MMK 125,050" */
export function formatMoney(minor: number): string {
  return formatter.format(minor / FACTOR)
}

/** 1250000 → "1.3M" — for tight spaces like chart labels. */
export function formatCompact(minor: number): string {
  return compactFormatter.format(minor / FACTOR)
}
