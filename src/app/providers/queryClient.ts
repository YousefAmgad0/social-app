import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { isNetworkError } from '@/shared/lib/networkError'

export function createAppQueryClient() {
  return new QueryClient({
    mutationCache: new MutationCache({
      onError: (error) => {
        if (isNetworkError(error)) {
          toast.error('No internet connection. Please check your connection.', {
            id: 'offline-error',
          })
        }
      },
    }),
    defaultOptions: {
      mutations: {
        networkMode: 'always',
      },
    },
  })
}
