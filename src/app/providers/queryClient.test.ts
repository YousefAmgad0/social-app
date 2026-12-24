import { AxiosError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createAppQueryClient } from '@/app/providers/queryClient'

const { mockToastError } = vi.hoisted(() => ({
  mockToastError: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    error: mockToastError,
  },
}))

describe('QueryClient offline mutations', () => {
  let queryClient: ReturnType<typeof createAppQueryClient>

  beforeEach(() => {
    vi.clearAllMocks()
    queryClient = createAppQueryClient()
  })

  it('executes mutations while the browser is offline', async () => {
    const mutationFn = vi
      .fn()
      .mockRejectedValue(new Error('No internet connection'))

    const mutation = queryClient.getMutationCache().build(queryClient, {
      mutationFn,
      retry: false,
    })

    await expect(mutation.execute(undefined)).rejects.toThrow(
      'No internet connection',
    )

    expect(mutationFn).toHaveBeenCalledOnce()
    expect(mutation.state.status).toBe('error')
    expect(mutation.state.isPaused).toBe(false)
  })

  it('shows a centralized toast for network errors', async () => {
    const networkError = new AxiosError(
      'No internet connection',
      AxiosError.ERR_NETWORK,
    )

    const mutation = queryClient.getMutationCache().build(queryClient, {
      mutationFn: vi.fn().mockRejectedValue(networkError),
      retry: false,
    })

    await expect(mutation.execute(undefined)).rejects.toBe(networkError)

    expect(mockToastError).toHaveBeenCalledOnce()
    expect(mockToastError).toHaveBeenCalledWith(
      'No internet connection. Please check your connection.',
      { id: 'offline-error' },
    )
  })

  it('does not show the centralized toast for ordinary errors', async () => {
    const mutation = queryClient.getMutationCache().build(queryClient, {
      mutationFn: vi.fn().mockRejectedValue(new Error('Request failed')),
      retry: false,
    })

    await expect(mutation.execute(undefined)).rejects.toThrow('Request failed')

    expect(mockToastError).not.toHaveBeenCalled()
  })
})
