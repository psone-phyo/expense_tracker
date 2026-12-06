import { describe, expect, it } from 'vitest'
import type { Category, Expense } from '../types'
import {
  buildInsights,
  categoryBreakdown,
  necessitySplit,
  percentChange,
  recurringSummary,
  sumAmounts,
  topExpenses,
} from './analytics'

const category = (id: string, name: string, necessity: 'need' | 'want'): Category => ({
  id,
  name,
  necessity,
  color: '#000000',
  user_id: 'u',
  created_at: '',
  updated_at: '',
  deleted_at: null,
})

let seq = 0
const expense = (category_id: string, amount: number, extra: Partial<Expense> = {}): Expense => ({
  id: String(++seq),
  user_id: 'u',
  category_id,
  amount,
  currency: 'SGD',
  spent_on: '2026-12-01',
  note: null,
  necessity: 'need',
  is_recurring: false,
  created_at: '',
  updated_at: '',
  deleted_at: null,
  ...extra,
})

const categories = new Map([
  ['food', category('food', 'Food', 'need')],
  ['fun', category('fun', 'Fun', 'want')],
  ['subs', category('subs', 'Subscriptions', 'want')],
])

const december = [
  expense('food', 3000),
  expense('food', 1000),
  expense('fun', 2000, { necessity: 'want' }),
  expense('subs', 500, { necessity: 'want', is_recurring: true }),
]
const november = [expense('food', 4000), expense('fun', 1000, { necessity: 'want' })]

describe('sumAmounts / percentChange', () => {
  it('adds integer amounts', () => {
    expect(sumAmounts(december)).toBe(6500)
  })

  it('returns null when there is nothing to compare with', () => {
    expect(percentChange(100, 0)).toBeNull()
    expect(percentChange(150, 100)).toBe(50)
    expect(percentChange(50, 100)).toBe(-50)
  })
})

describe('categoryBreakdown', () => {
  const result = categoryBreakdown(december, november, categories)

  it('sorts categories from biggest to smallest', () => {
    expect(result.map((c) => c.name)).toEqual(['Food', 'Fun', 'Subscriptions'])
  })

  it('computes share and change vs last month', () => {
    expect(result[0].total).toBe(4000)
    expect(result[0].percent).toBeCloseTo(61.54, 1)
    expect(result[0].change).toBe(0)
    expect(result[1].change).toBe(100) // Fun doubled
    expect(result[2].change).toBeNull() // new this month
  })

  it('shares add up to 100%', () => {
    expect(result.reduce((s, c) => s + c.percent, 0)).toBeCloseTo(100)
  })
})

describe('necessitySplit', () => {
  it('separates needs from removable wants', () => {
    expect(necessitySplit(december)).toEqual({ need: 4000, want: 2500, wantPercent: (2500 / 6500) * 100 })
  })

  it('handles an empty month', () => {
    expect(necessitySplit([]).wantPercent).toBe(0)
  })
})

describe('topExpenses / recurringSummary', () => {
  it('returns the biggest single expenses without mutating input', () => {
    const copy = [...december]
    expect(topExpenses(december, 2).map((e) => e.amount)).toEqual([3000, 2000])
    expect(december).toEqual(copy)
  })

  it('projects recurring costs over a year', () => {
    const summary = recurringSummary(december)
    expect(summary.items).toHaveLength(1)
    expect(summary.monthly).toBe(500)
    expect(summary.yearly).toBe(6000)
  })
})

describe('buildInsights', () => {
  const input = {
    total: sumAmounts(december),
    previousTotal: sumAmounts(november),
    breakdown: categoryBreakdown(december, november, categories),
    split: necessitySplit(december),
    recurring: recurringSummary(december),
    categoriesById: categories,
    current: december,
    format: (minor: number) => `$${minor}`,
  }

  it('names the biggest category, the growing one and the top want', () => {
    const text = buildInsights(input).join('\n')
    expect(text).toContain('Food is your biggest cost')
    expect(text).toContain('Fun grew 100%')
    expect(text).toContain('Halving Fun')
    expect(text).toContain('1 subscription costs')
  })

  it('does not suggest cancelling recurring needs like rent', () => {
    const rentOnly = [expense('food', 1000, { is_recurring: true })]
    const text = buildInsights({ ...input, recurring: recurringSummary(rentOnly) }).join('\n')
    expect(text).not.toContain('Cancel')
  })

  it('returns nothing for an empty month', () => {
    expect(buildInsights({ ...input, total: 0 })).toEqual([])
  })
})
