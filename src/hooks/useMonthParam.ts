import { useSearchParams } from 'react-router'
import { currentMonth, parseMonth } from '../lib/dates'
import { format } from 'date-fns'

/**
 * The selected month lives in the URL (?month=2026-12) instead of useState,
 * so it survives a refresh and both Dashboard and History share it.
 */
export function useMonthParam(): [string, (month: string) => void] {
  const [params, setParams] = useSearchParams()
  const raw = params.get('month')
  const month = raw ? format(parseMonth(raw), 'yyyy-MM') : currentMonth()

  function setMonth(next: string) {
    setParams(
      (prev) => {
        const copy = new URLSearchParams(prev)
        if (next === currentMonth()) copy.delete('month')
        else copy.set('month', next)
        return copy
      },
      { replace: true },
    )
  }

  return [month, setMonth]
}
