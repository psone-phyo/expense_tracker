import { newId } from '../lib/id'
import { supabase } from '../lib/supabase'
import type { Category, CategoryInput } from '../types'

// Plain async functions that talk to Supabase. React components never call
// Supabase directly — they use the hooks in src/hooks, which call these.

/** All categories, including soft-deleted ones (old expenses still need their names). */
export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('name')
  if (error) throw error
  return data as Category[]
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert({ id: newId(), ...input })
    .select()
    .single()
  if (error) throw error
  return data as Category
}

export async function updateCategory(id: string, changes: Partial<CategoryInput>): Promise<void> {
  const { error } = await supabase.from('categories').update(changes).eq('id', id)
  if (error) throw error
}

/** Soft delete: hide it from pickers but keep history intact. */
export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}
