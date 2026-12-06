import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createCategory, deleteCategory, fetchCategories, updateCategory } from '../api/categories'
import type { Category, CategoryInput } from '../types'

const KEY = ['categories']

/**
 * A custom hook = a function starting with "use" that combines other hooks.
 * Any component can call useCategories() and get the same cached data.
 */
export function useCategories() {
  const query = useQuery({ queryKey: KEY, queryFn: fetchCategories })

  // useMemo: only recompute when the data actually changes.
  const { active, byId } = useMemo(() => {
    const all = query.data ?? []
    return {
      active: all.filter((c) => !c.deleted_at),
      byId: new Map<string, Category>(all.map((c) => [c.id, c])),
    }
  }, [query.data])

  return { ...query, categories: active, categoriesById: byId }
}

export function useCategoryMutations() {
  const queryClient = useQueryClient()
  // After any change, mark the cached list as stale so it refetches.
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: KEY })

  return {
    create: useMutation({ mutationFn: (input: CategoryInput) => createCategory(input), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, changes }: { id: string; changes: Partial<CategoryInput> }) =>
        updateCategory(id, changes),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (id: string) => deleteCategory(id), onSuccess }),
  }
}
