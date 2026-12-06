import { QueryClient } from '@tanstack/react-query'

// TanStack Query caches server data in memory, so switching pages is instant
// and the same data is never fetched twice at the same time.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // treat data as fresh for 1 minute
      retry: 1,
    },
  },
})
