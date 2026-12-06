import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createExpense,
  deleteExpense,
  fetchExpense,
  fetchExpenses,
  updateExpense,
} from '../api/expenses'
import type { CurrencyCode } from '../lib/money'
import type { ExpenseInput } from '../types'

/** Expenses in a date range and currency. Both are part of the cache key. */
export function useExpenses(from: string, to: string, currency: CurrencyCode) {
  return useQuery({
    queryKey: ['expenses', from, to, currency],
    queryFn: () => fetchExpenses(from, to, currency),
  })
}

export function useExpense(id: string | undefined) {
  return useQuery({
    queryKey: ['expense', id],
    queryFn: () => fetchExpense(id!),
    enabled: Boolean(id), // don't run until we have an id
  })
}

export function useExpenseMutations() {
  const queryClient = useQueryClient()
  // ['expenses'] matches every ['expenses', from, to] entry, so all lists refresh.
  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['expenses'] })
    queryClient.invalidateQueries({ queryKey: ['expense'] })
  }

  return {
    create: useMutation({ mutationFn: (input: ExpenseInput) => createExpense(input), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: ExpenseInput }) => updateExpense(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (id: string) => deleteExpense(id), onSuccess }),
  }
}
