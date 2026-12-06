import { useMemo, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { DEFAULT_CURRENCY, formatCompact, formatMoney, isCurrencyCode, type CurrencyCode } from '../lib/money'
import { supabase } from '../lib/supabase'

/**
 * The user's active currency. It's saved in Supabase Auth "user metadata",
 * so the choice follows you between iPhone and Mac without an extra table.
 */
export function useCurrency() {
  const { user } = useAuth()
  const saved = user?.user_metadata?.currency
  const currency: CurrencyCode = isCurrencyCode(saved) ? saved : DEFAULT_CURRENCY
  const [saving, setSaving] = useState(false)

  async function setCurrency(next: CurrencyCode) {
    setSaving(true)
    // updateUser fires onAuthStateChange('USER_UPDATED'), so AuthProvider
    // receives the new user and every component re-renders with it.
    const { error } = await supabase.auth.updateUser({ data: { currency: next } })
    setSaving(false)
    if (error) throw error
  }

  // useMemo keeps the same function objects until the currency changes,
  // so components can safely list them as dependencies.
  const formatters = useMemo(
    () => ({
      /** Format an amount in the active currency. */
      format: (minor: number) => formatMoney(minor, currency),
      formatCompact: (minor: number) => formatCompact(minor, currency),
    }),
    [currency],
  )

  return { currency, setCurrency, saving, ...formatters }
}
