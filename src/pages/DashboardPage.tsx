import { useMemo } from 'react'
import { Link } from 'react-router'
import { CategoryBreakdown } from '../components/dashboard/CategoryBreakdown'
import { Insights } from '../components/dashboard/Insights'
import { NeedWantBar } from '../components/dashboard/NeedWantBar'
import { SummaryCards } from '../components/dashboard/SummaryCards'
import { TopExpenses } from '../components/dashboard/TopExpenses'
import { MonthPicker } from '../components/MonthPicker'
import { EmptyState, ErrorMessage, Spinner } from '../components/ui'
import { useCategories } from '../hooks/useCategories'
import { useCurrency } from '../hooks/useCurrency'
import { useExpenses } from '../hooks/useExpenses'
import { useMonthParam } from '../hooks/useMonthParam'
import {
  buildInsights,
  categoryBreakdown,
  necessitySplit,
  percentChange,
  recurringSummary,
  sumAmounts,
  topExpenses,
} from '../lib/analytics'
import { monthRange, shiftMonth } from '../lib/dates'

export default function DashboardPage() {
  const [month, setMonth] = useMonthParam()
  const current = monthRange(month)
  const previous = monthRange(shiftMonth(month, -1))

  // One request covers last month + this month; we split it below.
  const { currency, format } = useCurrency()
  const { data = [], isLoading, error } = useExpenses(previous.from, current.to, currency)
  const { categoriesById } = useCategories()

  const stats = useMemo(() => {
    const thisMonth = data.filter((e) => e.spent_on >= current.from)
    const lastMonth = data.filter((e) => e.spent_on < current.from)
    const total = sumAmounts(thisMonth)
    const previousTotal = sumAmounts(lastMonth)
    const breakdown = categoryBreakdown(thisMonth, lastMonth, categoriesById)
    const split = necessitySplit(thisMonth)
    const recurring = recurringSummary(thisMonth)
    return {
      thisMonth,
      total,
      change: percentChange(total, previousTotal),
      breakdown,
      split,
      recurring,
      top: topExpenses(thisMonth),
      insights: buildInsights({
        total,
        previousTotal,
        breakdown,
        split,
        recurring,
        categoriesById,
        current: thisMonth,
        format,
      }),
    }
  }, [data, current.from, categoriesById, format])

  return (
    <>
      <MonthPicker month={month} onChange={setMonth} />
      <ErrorMessage error={error} />

      {isLoading ? (
        <Spinner />
      ) : stats.thisMonth.length === 0 ? (
        <EmptyState title={`No ${currency} expenses this month`}>
          <Link to="/add" className="font-medium text-brand-700">
            Add your first expense
          </Link>
        </EmptyState>
      ) : (
        <>
          <SummaryCards
            total={stats.total}
            change={stats.change}
            want={stats.split.want}
            wantPercent={stats.split.wantPercent}
            recurringMonthly={stats.recurring.monthly}
            recurringYearly={stats.recurring.yearly}
          />
          <Insights items={stats.insights} />
          <CategoryBreakdown items={stats.breakdown} total={stats.total} />
          <NeedWantBar need={stats.split.need} want={stats.split.want} />
          <TopExpenses title="Biggest expenses" expenses={stats.top} categoriesById={categoriesById} />
          <TopExpenses title="Recurring & subscriptions" expenses={stats.recurring.items} categoriesById={categoriesById} />
        </>
      )}
    </>
  )
}
