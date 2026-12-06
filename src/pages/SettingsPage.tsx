import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { LogoutIcon, TagIcon } from '../components/icons'
import { Button, Card, ErrorMessage } from '../components/ui'
import { useCurrency } from '../hooks/useCurrency'
import { CURRENCIES, CURRENCY_CODES, formatMoney, type CurrencyCode } from '../lib/money'

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const { currency, setCurrency, saving } = useCurrency()
  const [error, setError] = useState<unknown>(null)

  async function choose(code: CurrencyCode) {
    if (code === currency) return
    setError(null)
    try {
      await setCurrency(code)
    } catch (err) {
      setError(err)
    }
  }

  return (
    <>
      <h1 className="text-xl font-bold">Settings</h1>

      <Card className="space-y-3">
        <div>
          <h2 className="font-semibold">Currency</h2>
          <p className="text-sm text-slate-500">
            New expenses use this currency, and the dashboard and history show only expenses in it.
            Expenses you already saved keep their own currency.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Currency">
          {CURRENCY_CODES.map((code) => (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={currency === code}
              disabled={saving}
              onClick={() => choose(code)}
              className={`rounded-xl px-3 py-3 text-left ring-1 transition disabled:opacity-60 ${
                currency === code ? 'bg-brand-50 ring-2 ring-brand-500' : 'bg-white ring-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block font-semibold">{code}</span>
              <span className="block text-xs text-slate-500">{CURRENCIES[code].label}</span>
              <span className="mt-1 block text-sm tabular-nums text-slate-700">
                {formatMoney(CURRENCIES[code].decimals ? 1250 : 15000, code)}
              </span>
            </button>
          ))}
        </div>
        <ErrorMessage error={error} />
      </Card>

      <Card flush>
        <Link to="/categories" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
          <TagIcon className="size-5 text-slate-500" />
          <span className="flex-1 font-medium">Manage categories</span>
          <span className="text-slate-400">›</span>
        </Link>
      </Card>

      <Card className="space-y-3">
        <div>
          <h2 className="font-semibold">Account</h2>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
        <Button variant="secondary" className="w-full" onClick={signOut}>
          <LogoutIcon className="size-4" /> Sign out
        </Button>
      </Card>
    </>
  )
}
