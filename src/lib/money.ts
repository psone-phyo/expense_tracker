// Money is stored as an INTEGER in each currency's smallest unit,
// because floats can't add up money exactly: 0.1 + 0.2 !== 0.3.
//   MMK → whole kyat   (1500 = K1,500)
//   SGD → cents        (1250 = S$12.50)

export const CURRENCIES = {
  MMK: { label: 'Myanmar Kyat', decimals: 0 },
  SGD: { label: 'Singapore Dollar', decimals: 2 },
} as const

export type CurrencyCode = keyof typeof CURRENCIES

export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[]

export const DEFAULT_CURRENCY: CurrencyCode = 'MMK'

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && value in CURRENCIES
}

export function decimalsFor(currency: CurrencyCode): number {
  return CURRENCIES[currency].decimals
}

/** "12.5" in SGD → 1250. Returns null if not a positive number or too many decimals. */
export function parseAmount(input: string, currency: CurrencyCode = DEFAULT_CURRENCY): number | null {
  const decimals = decimalsFor(currency)
  const cleaned = input.replace(/[,\s]/g, '')
  const pattern = decimals > 0 ? new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`) : /^\d+$/
  if (!pattern.test(cleaned)) return null
  const minor = Math.round(Number(cleaned) * 10 ** decimals)
  return minor > 0 ? minor : null
}

/** 1250 in SGD → "12.50" — the value to put back into an <input>. */
export function amountToInput(minor: number, currency: CurrencyCode = DEFAULT_CURRENCY): string {
  const decimals = decimalsFor(currency)
  return (minor / 10 ** decimals).toFixed(decimals)
}

// Creating Intl formatters is slow, so build each one once and reuse it.
const formatters = new Map<string, Intl.NumberFormat>()

function formatter(currency: CurrencyCode, compact: boolean): Intl.NumberFormat {
  const key = `${currency}:${compact}`
  let f = formatters.get(key)
  if (!f) {
    const decimals = decimalsFor(currency)
    f = new Intl.NumberFormat('en-SG', {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol', // "$" / "K" instead of "SGD" / "MMK"
      ...(compact
        ? { notation: 'compact', maximumFractionDigits: 1 }
        : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    })
    formatters.set(key, f)
  }
  return f
}

/** 1250, 'SGD' → "$12.50" · 150000, 'MMK' → "K150,000" */
export function formatMoney(minor: number, currency: CurrencyCode = DEFAULT_CURRENCY): string {
  return formatter(currency, false).format(minor / 10 ** decimalsFor(currency))
}

/** 1250000, 'MMK' → "K1.3M" — for tight spaces like chart labels. */
export function formatCompact(minor: number, currency: CurrencyCode = DEFAULT_CURRENCY): string {
  return formatter(currency, true).format(minor / 10 ** decimalsFor(currency))
}
