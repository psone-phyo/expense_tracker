import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { RepeatIcon } from '../components/icons'
import { MonthPicker } from '../components/MonthPicker'
import { Card, CategoryDot, EmptyState, ErrorMessage, inputClass, NecessityBadge, Spinner } from '../components/ui'
import { useCategories } from '../hooks/useCategories'
import { useCurrency } from '../hooks/useCurrency'
import { useExpenses } from '../hooks/useExpenses'
import { useMonthParam } from '../hooks/useMonthParam'
import { dayLabel, monthRange } from '../lib/dates'
import { formatMoney } from '../lib/money'
import type { Expense } from '../types'

export default function TransactionsPage() {
  const [month, setMonth] = useMonthParam()
  const { from, to } = monthRange(month)
  const { currency, format } = useCurrency()
  const { data: expenses = [], isLoading, error } = useExpenses(from, to, currency)
  const { categories, categoriesById } = useCategories()

  const [categoryFilter, setCategoryFilter] = useState('')
  const [search, setSearch] = useState('')

  // Derived data: computed from state on every render, never stored in state.
  const filtered = useMemo(() => {
    const text = search.trim().toLowerCase()
    return expenses.filter((e) => {
      if (categoryFilter && e.category_id !== categoryFilter) return false
      if (!text) return true
      const categoryName = categoriesById.get(e.category_id)?.name ?? ''
      return `${e.note ?? ''} ${categoryName}`.toLowerCase().includes(text)
    })
  }, [expenses, categoryFilter, search, categoriesById])

  const groups = useMemo(() => groupByDay(filtered), [filtered])
  const total = filtered.reduce((sum, e) => sum + e.amount, 0)

  return (
    <>
      <MonthPicker month={month} onChange={setMonth} />

      <div className="grid grid-cols-2 gap-2">
        <input
          className={inputClass}
          type="search"
          placeholder="Search notes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className={inputClass} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-baseline justify-between px-1">
        <span className="text-sm text-slate-500">
          {filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'}
        </span>
        <span className="font-semibold">{format(total)}</span>
      </div>

      <ErrorMessage error={error} />
      {isLoading ? (
        <Spinner />
      ) : groups.length === 0 ? (
        <EmptyState title="Nothing here">
          {expenses.length === 0 ? `No ${currency} expenses this month yet.` : 'No expenses match your filters.'}
        </EmptyState>
      ) : (
        groups.map(([day, items]) => (
          <Card key={day} flush>
            <div className="flex justify-between border-b border-slate-100 px-4 py-2 text-sm text-slate-500">
              <span>{dayLabel(day)}</span>
              <span>{format(items.reduce((s, e) => s + e.amount, 0))}</span>
            </div>
            <ul className="divide-y divide-slate-100">
              {items.map((e) => {
                const category = categoriesById.get(e.category_id)
                return (
                  <li key={e.id}>
                    <Link to={`/expenses/${e.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                      <CategoryDot color={category?.color ?? '#94a3b8'} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{e.note || category?.name || 'Expense'}</p>
                        <p className="flex items-center gap-2 text-xs text-slate-500">
                          {e.note && <span className="truncate">{category?.name}</span>}
                          <NecessityBadge necessity={e.necessity} />
                          {e.is_recurring && <RepeatIcon className="size-3.5 text-violet-600" />}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums">{formatMoney(e.amount, e.currency)}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Card>
        ))
      )}
    </>
  )
}

/** [['2026-12-06', [...]], ['2026-12-05', [...]]] — keeps the newest-first order. */
function groupByDay(expenses: Expense[]): [string, Expense[]][] {
  const map = new Map<string, Expense[]>()
  for (const e of expenses) {
    const list = map.get(e.spent_on) ?? []
    list.push(e)
    map.set(e.spent_on, list)
  }
  return [...map.entries()]
}
