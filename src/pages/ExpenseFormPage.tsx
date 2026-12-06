import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { RepeatIcon } from '../components/icons'
import { Button, Card, CategoryDot, EmptyState, ErrorMessage, Field, inputClass, Spinner } from '../components/ui'
import { useCategories } from '../hooks/useCategories'
import { useCurrency } from '../hooks/useCurrency'
import { useExpense, useExpenseMutations } from '../hooks/useExpenses'
import { todayString } from '../lib/dates'
import { amountToInput, CURRENCY_CODES, decimalsFor, parseAmount, type CurrencyCode } from '../lib/money'
import type { Expense, ExpenseInput, Necessity } from '../types'

/** /add → new expense.  /expenses/:id → edit an existing one. */
export default function ExpenseFormPage() {
  const { id } = useParams()
  const expense = useExpense(id)
  const { categories, isLoading } = useCategories()

  if (isLoading || (id && expense.isLoading)) return <Spinner />
  if (expense.error) return <ErrorMessage error={expense.error} />
  if (categories.length === 0) {
    return (
      <EmptyState title="No categories yet">
        <Link to="/categories" className="font-medium text-brand-700">
          Create a category first
        </Link>
      </EmptyState>
    )
  }

  // `key` makes React build a fresh form whenever we switch expense,
  // so the form's starting state always matches the loaded data.
  return <ExpenseForm key={id ?? 'new'} existing={expense.data} />
}

function ExpenseForm({ existing }: { existing?: Expense }) {
  const navigate = useNavigate()
  const { categories, categoriesById } = useCategories()
  const { create, update, remove } = useExpenseMutations()
  const { currency: activeCurrency } = useCurrency()

  // One useState per form field ("controlled inputs").
  const [currency, setCurrency] = useState<CurrencyCode>(existing?.currency ?? activeCurrency)
  const [amount, setAmount] = useState(existing ? amountToInput(existing.amount, existing.currency) : '')
  const [categoryId, setCategoryId] = useState(existing?.category_id ?? '')
  const [necessity, setNecessity] = useState<Necessity>(existing?.necessity ?? 'need')
  const [spentOn, setSpentOn] = useState(existing?.spent_on ?? todayString())
  const [note, setNote] = useState(existing?.note ?? '')
  const [isRecurring, setIsRecurring] = useState(existing?.is_recurring ?? false)
  const [formError, setFormError] = useState<string | null>(null)

  const saving = create.isPending || update.isPending
  const mutationError = create.error ?? update.error ?? remove.error

  function pickCategory(id: string) {
    setCategoryId(id)
    // Use the category's default need/want; the user can still flip it.
    const category = categoriesById.get(id)
    if (category) setNecessity(category.necessity)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const minor = parseAmount(amount, currency)
    if (minor === null) {
      const decimals = decimalsFor(currency)
      return setFormError(
        decimals > 0
          ? `Enter an amount greater than 0 (up to ${decimals} decimal places).`
          : `Enter a whole amount greater than 0 (${currency} has no decimals).`,
      )
    }
    if (!categoryId) return setFormError('Pick a category.')
    setFormError(null)

    const input: ExpenseInput = {
      amount: minor,
      currency,
      category_id: categoryId,
      necessity,
      spent_on: spentOn,
      note: note.trim() || null,
      is_recurring: isRecurring,
    }

    if (existing) {
      await update.mutateAsync({ id: existing.id, input })
      navigate(`/transactions?month=${spentOn.slice(0, 7)}`)
    } else {
      await create.mutateAsync(input)
      navigate('/')
    }
  }

  async function handleDelete() {
    if (!existing || !window.confirm('Delete this expense?')) return
    await remove.mutateAsync(existing.id)
    navigate(-1)
  }

  // Keep a deleted category visible when editing an old expense that uses it.
  const choices =
    existing && !categories.some((c) => c.id === existing.category_id)
      ? [...categories, categoriesById.get(existing.category_id)!].filter(Boolean)
      : categories

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-xl font-bold">{existing ? 'Edit expense' : 'Add expense'}</h1>

      <Card className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="amount" className="text-sm font-medium text-slate-700">
              Amount
            </label>
            {/* Per-expense currency, e.g. log a Yangon bill while living in Singapore. */}
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold" role="radiogroup" aria-label="Currency">
              {CURRENCY_CODES.map((code) => (
                <button
                  key={code}
                  type="button"
                  role="radio"
                  aria-checked={currency === code}
                  onClick={() => setCurrency(code)}
                  className={`rounded-md px-2.5 py-1 ${currency === code ? 'bg-white shadow-sm' : 'text-slate-500'}`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
          <input
            id="amount"
            className={`${inputClass} text-2xl font-semibold`}
            // 'decimal' shows a keypad WITH a dot on iPhone; 'numeric' has digits only.
            inputMode={decimalsFor(currency) > 0 ? 'decimal' : 'numeric'}
            placeholder={decimalsFor(currency) > 0 ? '0.00' : '0'}
            autoFocus={!existing}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          {currency !== activeCurrency && (
            <p className="text-xs text-amber-700">
              Your dashboard shows {activeCurrency}. Switch to {currency} in Settings to see this expense there.
            </p>
          )}
        </div>

        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-slate-700">Category</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => pickCategory(c.id)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm ring-1 transition ${
                  categoryId === c.id
                    ? 'bg-brand-50 font-semibold ring-2 ring-brand-500'
                    : 'bg-white ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <CategoryDot color={c.color} />
                <span className="truncate">{c.name}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-slate-700">Is it essential?</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['need', 'want'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setNecessity(value)}
                className={`rounded-xl px-3 py-2.5 text-sm ring-1 ${
                  necessity === value
                    ? value === 'need'
                      ? 'bg-sky-50 font-semibold text-sky-800 ring-2 ring-sky-500'
                      : 'bg-amber-50 font-semibold text-amber-800 ring-2 ring-amber-500'
                    : 'bg-white ring-slate-200'
                }`}
              >
                {value === 'need' ? 'Need — essential' : 'Want — could cut'}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <input
              className={inputClass}
              type="date"
              required
              value={spentOn}
              onChange={(e) => setSpentOn(e.target.value)}
            />
          </Field>
          <label className="flex items-end">
            <span
              className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm ring-1 ${
                isRecurring ? 'bg-violet-50 text-violet-800 ring-violet-400' : 'bg-white ring-slate-200'
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
              />
              <RepeatIcon className="size-4" />
              Monthly / subscription
            </span>
          </label>
        </div>

        <Field label="Note (optional)">
          <input
            className={inputClass}
            maxLength={200}
            placeholder="e.g. Lunch with team"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
      </Card>

      {formError && <ErrorMessage error={formError} />}
      <ErrorMessage error={mutationError} />

      <div className="flex gap-3">
        {existing && (
          <Button type="button" variant="danger" onClick={handleDelete} disabled={remove.isPending}>
            Delete
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={saving}>
          {saving ? 'Saving…' : existing ? 'Save changes' : 'Add expense'}
        </Button>
      </div>
    </form>
  )
}
