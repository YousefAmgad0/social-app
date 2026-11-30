import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider } from 'react-redux'
import { Toaster } from 'sonner'
import type { PropsWithChildren } from 'react'

import { store } from '@/app/store/store'
import SessionInitializer from '@/app/providers/SessionInitializer'
import ErrorBoundary from '@/app/components/ErrorBoundary'

const queryClient = new QueryClient()

function AppProviders({ children }: PropsWithChildren) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <SessionInitializer>{children}</SessionInitializer>

          <Toaster position="top-right" />
        </ErrorBoundary>
      </QueryClientProvider>
    </Provider>
  )
}

export default AppProviders
