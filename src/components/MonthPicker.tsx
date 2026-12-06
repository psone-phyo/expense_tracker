import { currentMonth, monthLabel, shiftMonth } from '../lib/dates'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

interface MonthPickerProps {
  month: string
  onChange: (month: string) => void
}

export function MonthPicker({ month, onChange }: MonthPickerProps) {
  const isCurrent = month >= currentMonth() // 'YYYY-MM' strings compare correctly

  return (
    <div className="flex items-center justify-between rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/70">
      <button
        type="button"
        className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
        onClick={() => onChange(shiftMonth(month, -1))}
        aria-label="Previous month"
      >
        <ChevronLeftIcon />
      </button>
      <span className="font-semibold">{monthLabel(month)}</span>
      <button
        type="button"
        className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
        onClick={() => onChange(shiftMonth(month, 1))}
        disabled={isCurrent}
        aria-label="Next month"
      >
        <ChevronRightIcon />
      </button>
    </div>
  )
}
