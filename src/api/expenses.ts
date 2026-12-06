import { newId } from '../lib/id'
import type { CurrencyCode } from '../lib/money'
import { supabase } from '../lib/supabase'
import type { Expense, ExpenseInput } from '../types'

/** Expenses in one currency between two 'YYYY-MM-DD' dates (inclusive), newest first. */
export async function fetchExpenses(from: string, to: string, currency: CurrencyCode): Promise<Expense[]> {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .is('deleted_at', null)
    .eq('currency', currency)
    .gte('spent_on', from)
    .lte('spent_on', to)
    .order('spent_on', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Expense[]
}

export async function fetchExpense(id: string): Promise<Expense> {
  const { data, error } = await supabase.from('expenses').select('*').eq('id', id).single()
  if (error) throw error
  return data as Expense
}

export async function createExpense(input: ExpenseInput): Promise<void> {
  const { error } = await supabase.from('expenses').insert({ id: newId(), ...input })
  if (error) throw error
}

export async function updateExpense(id: string, input: ExpenseInput): Promise<void> {
  const { error } = await supabase.from('expenses').update(input).eq('id', id)
  if (error) throw error
}

/** Soft delete (sets deleted_at) so a future offline sync can see the delete. */
export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase
    .from('expenses')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}
