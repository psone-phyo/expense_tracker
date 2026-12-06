import type { Category, Expense, Necessity } from '../types'

// Pure functions: data in → numbers out. No React, no Supabase.
// That makes them easy to test (see analytics.test.ts) and to reuse later
// with an offline database.

export interface CategoryTotal {
  categoryId: string
  name: string
  color: string
  necessity: Necessity
  total: number
  /** Share of this month's spending, 0–100. */
  percent: number
  previousTotal: number
  /** % change vs last month, or null when last month was 0. */
  change: number | null
}

export function sumAmounts(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0)
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}

function totalsByCategory(expenses: Expense[]): Map<string, number> {
  const totals = new Map<string, number>()
  for (const e of expenses) totals.set(e.category_id, (totals.get(e.category_id) ?? 0) + e.amount)
  return totals
}

/** "Which expense is biggest?" — categories sorted from biggest to smallest. */
export function categoryBreakdown(
  current: Expense[],
  previous: Expense[],
  categoriesById: Map<string, Category>,
): CategoryTotal[] {
  const now = totalsByCategory(current)
  const before = totalsByCategory(previous)
  const grandTotal = sumAmounts(current)

  return [...now.entries()]
    .map(([categoryId, total]) => {
      const category = categoriesById.get(categoryId)
      const previousTotal = before.get(categoryId) ?? 0
      return {
        categoryId,
        name: category?.name ?? 'Unknown',
        color: category?.color ?? '#94a3b8',
        necessity: category?.necessity ?? 'need',
        total,
        percent: grandTotal ? (total / grandTotal) * 100 : 0,
        previousTotal,
        change: percentChange(total, previousTotal),
      }
    })
    .sort((a, b) => b.total - a.total)
}

/** Need vs want. Wants are the spending you could remove. */
export function necessitySplit(expenses: Expense[]) {
  let need = 0
  let want = 0
  for (const e of expenses) {
    if (e.necessity === 'want') want += e.amount
    else need += e.amount
  }
  const total = need + want
  return { need, want, wantPercent: total ? (want / total) * 100 : 0 }
}

export function topExpenses(expenses: Expense[], count = 5): Expense[] {
  return [...expenses].sort((a, b) => b.amount - a.amount).slice(0, count)
}

/** Subscriptions and other monthly costs — small per month, big per year. */
export function recurringSummary(expenses: Expense[]) {
  const items = expenses.filter((e) => e.is_recurring).sort((a, b) => b.amount - a.amount)
  const monthly = sumAmounts(items)
  return { items, monthly, yearly: monthly * 12 }
}

interface InsightInput {
  total: number
  previousTotal: number
  breakdown: CategoryTotal[]
  split: ReturnType<typeof necessitySplit>
  recurring: ReturnType<typeof recurringSummary>
  categoriesById: Map<string, Category>
  current: Expense[]
  /** Formats an amount in the currency being analysed, e.g. "$12.50". */
  format: (minor: number) => string
}

/** Plain-language tips shown at the top of the dashboard. */
export function buildInsights(input: InsightInput): string[] {
  const { total, previousTotal, breakdown, split, recurring, categoriesById, current, format } = input
  if (total === 0) return []
  const insights: string[] = []

  const biggest = breakdown[0]
  if (biggest) {
    insights.push(
      `${biggest.name} is your biggest cost: ${format(biggest.total)} (${Math.round(biggest.percent)}% of spending).`,
    )
  }

  const change = percentChange(total, previousTotal)
  if (change !== null && Math.abs(change) >= 10) {
    insights.push(
      `You spent ${Math.round(Math.abs(change))}% ${change > 0 ? 'more' : 'less'} than last month.`,
    )
  }

  const grower = breakdown
    .filter((c) => c.change !== null && c.change >= 25 && c.total - c.previousTotal > 0)
    .sort((a, b) => b.total - b.previousTotal - (a.total - a.previousTotal))[0]
  if (grower) {
    insights.push(
      `${grower.name} grew ${Math.round(grower.change!)}% vs last month (+${format(grower.total - grower.previousTotal)}).`,
    )
  }

  if (split.want > 0) {
    const overGuideline = split.wantPercent > 30 ? ' — above the 30% guideline of the 50/30/20 rule' : ''
    insights.push(
      `Wants are ${format(split.want)} (${Math.round(split.wantPercent)}%) of this month${overGuideline}. This is the part you can cut.`,
    )
  }

  // Biggest "want" category, using each expense's own need/want tag.
  const wantTotals = totalsByCategory(current.filter((e) => e.necessity === 'want'))
  const [topWantId, topWantTotal] = [...wantTotals.entries()].sort((a, b) => b[1] - a[1])[0] ?? []
  if (topWantId && topWantTotal) {
    const half = Math.round(topWantTotal / 2)
    insights.push(
      `Halving ${categoriesById.get(topWantId)?.name ?? 'your top want'} would save about ${format(half)} a month (${format(half * 12)} a year).`,
    )
  }

  // Only recurring *wants* (subscriptions) are worth cancelling — not rent.
  const subscriptions = recurring.items.filter((e) => e.necessity === 'want')
  if (subscriptions.length > 0) {
    const monthly = sumAmounts(subscriptions)
    insights.push(
      `${subscriptions.length} ${subscriptions.length === 1 ? 'subscription costs' : 'subscriptions cost'} ${format(monthly)}/month — ${format(monthly * 12)} a year. Cancel the ones you don't use.`,
    )
  }

  return insights
}
