import type { CurrencyCode } from './lib/money'

/** 'need' = essential spending, 'want' = discretionary (can be cut). */
export type Necessity = 'need' | 'want'

export interface Category {
  id: string
  user_id: string
  name: string
  necessity: Necessity
  color: string
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface Expense {
  id: string
  user_id: string
  category_id: string
  /** Integer in the smallest unit of `currency` (see lib/money.ts). */
  amount: number
  currency: CurrencyCode
  /** 'YYYY-MM-DD' */
  spent_on: string
  note: string | null
  necessity: Necessity
  is_recurring: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** What the expense form sends — the database fills in the rest. */
export type ExpenseInput = Pick<
  Expense,
  'category_id' | 'amount' | 'currency' | 'spent_on' | 'note' | 'necessity' | 'is_recurring'
>

export type CategoryInput = Pick<Category, 'name' | 'necessity' | 'color'>
