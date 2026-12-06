import { ArrowDownIcon, ArrowUpIcon, RepeatIcon } from '../icons'
import { Card } from '../ui'
import { useCurrency } from '../../hooks/useCurrency'

interface SummaryCardsProps {
  total: number
  change: number | null
  want: number
  wantPercent: number
  recurringMonthly: number
  recurringYearly: number
}

export function SummaryCards(props: SummaryCardsProps) {
  const { format } = useCurrency()
  const { total, change, want, wantPercent, recurringMonthly, recurringYearly } = props
  const up = change !== null && change > 0

  return (
    <div className="grid grid-cols-2 gap-3">
      <Card className="col-span-2 bg-gradient-to-br from-brand-600 to-brand-700 text-white ring-0">
        <p className="text-sm text-brand-100">Spent this month</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">{format(total)}</p>
        {change !== null && (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-sm">
            {up ? <ArrowUpIcon className="size-4" /> : <ArrowDownIcon className="size-4" />}
            {Math.abs(Math.round(change))}% vs last month
          </p>
        )}
      </Card>

      <Card>
        <p className="text-sm text-slate-500">Wants (removable)</p>
        <p className="mt-1 text-lg font-bold tabular-nums text-amber-700">{format(want)}</p>
        <p className="text-xs text-slate-500">{Math.round(wantPercent)}% of spending</p>
      </Card>

      <Card>
        <p className="flex items-center gap-1 text-sm text-slate-500">
          <RepeatIcon className="size-3.5" /> Recurring
        </p>
        <p className="mt-1 text-lg font-bold tabular-nums text-violet-700">{format(recurringMonthly)}</p>
        <p className="text-xs text-slate-500">{format(recurringYearly)} / year</p>
      </Card>
    </div>
  )
}
