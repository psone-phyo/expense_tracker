import { useState, type FormEvent } from 'react'
import { Button, Card, CategoryDot, ErrorMessage, Field, inputClass, NecessityBadge, Spinner } from '../components/ui'
import { useCategories, useCategoryMutations } from '../hooks/useCategories'
import type { Category, Necessity } from '../types'

const PALETTE = [
  '#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#06b6d4',
  '#ef4444', '#14b8a6', '#ec4899', '#f97316', '#a855f7', '#64748b',
]

export default function CategoriesPage() {
  const { categories, isLoading, error } = useCategories()

  return (
    <>
      <div>
        <h1 className="text-xl font-bold">Categories</h1>
        <p className="text-sm text-slate-500">
          Mark each category as a <b>need</b> (essential) or a <b>want</b> (could cut). New expenses use
          this as their default.
        </p>
      </div>

      <NewCategoryForm />

      <ErrorMessage error={error} />
      {isLoading ? (
        <Spinner />
      ) : (
        <Card className="p-0">
          <ul className="divide-y divide-slate-100">
            {categories.map((c) => (
              <CategoryRow key={c.id} category={c} />
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}

function NewCategoryForm() {
  const { create } = useCategoryMutations()
  const [name, setName] = useState('')
  const [necessity, setNecessity] = useState<Necessity>('want')
  const [color, setColor] = useState(PALETTE[0])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    await create.mutateAsync({ name: name.trim(), necessity, color })
    setName('')
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <Field label="New category">
            <input
              className={inputClass}
              placeholder="e.g. Coffee"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label="Type">
            <select
              className={inputClass}
              value={necessity}
              onChange={(e) => setNecessity(e.target.value as Necessity)}
            >
              <option value="need">Need</option>
              <option value="want">Want</option>
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={c}
              onClick={() => setColor(c)}
              className={`size-7 rounded-full ${color === c ? 'ring-2 ring-slate-900 ring-offset-2' : ''}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <ErrorMessage error={create.error} />
        <Button type="submit" className="w-full" disabled={create.isPending || !name.trim()}>
          Add category
        </Button>
      </form>
    </Card>
  )
}

function CategoryRow({ category }: { category: Category }) {
  const { update, remove } = useCategoryMutations()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)

  async function saveName(event: FormEvent) {
    event.preventDefault()
    if (name.trim() && name.trim() !== category.name) {
      await update.mutateAsync({ id: category.id, changes: { name: name.trim() } })
    }
    setEditing(false)
  }

  function toggleNecessity() {
    const next: Necessity = category.necessity === 'need' ? 'want' : 'need'
    update.mutate({ id: category.id, changes: { necessity: next } })
  }

  function handleDelete() {
    if (window.confirm(`Delete "${category.name}"? Past expenses keep it, but you can't pick it anymore.`)) {
      remove.mutate(category.id)
    }
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <CategoryDot color={category.color} />
      {editing ? (
        <form onSubmit={saveName} className="flex flex-1 gap-2">
          <input
            className={`${inputClass} py-1.5`}
            autoFocus
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
          />
        </form>
      ) : (
        <button type="button" className="flex-1 truncate text-left font-medium" onClick={() => setEditing(true)}>
          {category.name}
        </button>
      )}
      <button type="button" onClick={toggleNecessity} title="Switch need / want">
        <NecessityBadge necessity={category.necessity} />
      </button>
      <button type="button" onClick={handleDelete} className="text-sm text-slate-400 hover:text-red-600">
        Delete
      </button>
    </li>
  )
}
