import { Cell, Pie, PieChart } from 'recharts'
import type { CategoryTotal } from '../../lib/analytics'
import { useCurrency } from '../../hooks/useCurrency'
import { Card, NecessityBadge } from '../ui'

/** "Where did my money go?" — donut chart + ranked list. */
export function CategoryBreakdown({ items, total }: { items: CategoryTotal[]; total: number }) {
  const { format, formatCompact } = useCurrency()
  return (
    <Card>
      <h2 className="font-semibold">Where it went</h2>

      <div className="relative mx-auto my-2 size-48">
        <PieChart width={192} height={192}>
          <Pie
            data={items}
            dataKey="total"
            nameKey="name"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={items.length > 1 ? 2 : 0}
            stroke="none"
            isAnimationActive={false}
          >
            {items.map((item) => (
              <Cell key={item.categoryId} fill={item.color} />
            ))}
          </Pie>
        </PieChart>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-xs text-slate-500">Total</span>
          <span className="text-lg font-bold">{formatCompact(total)}</span>
        </div>
      </div>

      <ol className="space-y-3">
        {items.map((item, index) => (
          <li key={item.categoryId}>
            <div className="flex items-center gap-2 text-sm">
              <span className="w-4 text-slate-400">{index + 1}</span>
              <span className="flex-1 truncate font-medium">{item.name}</span>
              <NecessityBadge necessity={item.necessity} />
              <span className="font-semibold tabular-nums">{format(item.total)}</span>
            </div>
            <div className="mt-1 flex items-center gap-2 pl-6">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full" style={{ width: `${item.percent}%`, backgroundColor: item.color }} />
              </div>
              <span className="w-10 text-right text-xs text-slate-500">{Math.round(item.percent)}%</span>
              <ChangeTag change={item.change} />
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}

function ChangeTag({ change }: { change: number | null }) {
  if (change === null) return <span className="w-14 text-right text-xs text-slate-400">new</span>
  const rounded = Math.round(change)
  const color = rounded > 0 ? 'text-red-600' : rounded < 0 ? 'text-emerald-600' : 'text-slate-400'
  return (
    <span className={`w-14 text-right text-xs font-medium ${color}`}>
      {rounded > 0 ? '+' : ''}
      {rounded}%
    </span>
  )
}
