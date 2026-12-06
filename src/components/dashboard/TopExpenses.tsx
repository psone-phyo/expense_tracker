import { Link } from 'react-router'
import { dayLabel } from '../../lib/dates'
import { formatMoney } from '../../lib/money'
import type { Category, Expense } from '../../types'
import { Card, CategoryDot } from '../ui'

interface TopExpensesProps {
  title: string
  expenses: Expense[]
  categoriesById: Map<string, Category>
}

export function TopExpenses({ title, expenses, categoriesById }: TopExpensesProps) {
  if (expenses.length === 0) return null
  return (
    <Card flush>
      <h2 className="px-4 pt-4 font-semibold">{title}</h2>
      <ul className="mt-2 divide-y divide-slate-100">
        {expenses.map((e) => {
          const category = categoriesById.get(e.category_id)
          return (
            <li key={e.id}>
              <Link to={`/expenses/${e.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                <CategoryDot color={category?.color ?? '#94a3b8'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{e.note || category?.name}</p>
                  <p className="text-xs text-slate-500">
                    {category?.name} · {dayLabel(e.spent_on)}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatMoney(e.amount, e.currency)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
