import { useCurrency } from '../../hooks/useCurrency'
import { Card } from '../ui'

/** One bar split into needs and wants, with the 50/30/20 guideline for wants. */
export function NeedWantBar({ need, want }: { need: number; want: number }) {
  const { format } = useCurrency()
  const total = need + want
  const wantPct = total ? (want / total) * 100 : 0

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Needs vs wants</h2>
        <span className="text-xs text-slate-500">Guideline: wants ≤ 30%</span>
      </div>
      <div className="relative mt-3 flex h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="bg-sky-500" style={{ width: `${100 - wantPct}%` }} />
        <div className="bg-amber-400" style={{ width: `${wantPct}%` }} />
        <div className="absolute inset-y-0 left-[70%] w-0.5 bg-slate-900/40" title="30% wants guideline" />
      </div>
      <div className="mt-2 flex justify-between text-sm">
        <span className="text-sky-700">
          Needs <b className="tabular-nums">{format(need)}</b>
        </span>
        <span className="text-amber-700">
          Wants <b className="tabular-nums">{format(want)}</b>
        </span>
      </div>
    </Card>
  )
}
