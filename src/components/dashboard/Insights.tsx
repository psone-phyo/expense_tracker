import { Card } from '../ui'

export function Insights({ items }: { items: string[] }) {
  if (items.length === 0) return null
  return (
    <Card>
      <h2 className="font-semibold">Insights</h2>
      <ul className="mt-2 space-y-2">
        {items.map((text) => (
          <li key={text} className="flex gap-2 text-sm text-slate-700">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
            {text}
          </li>
        ))}
      </ul>
    </Card>
  )
}
