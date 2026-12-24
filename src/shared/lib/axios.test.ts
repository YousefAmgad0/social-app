import { AxiosError, AxiosHeaders, type AxiosAdapter } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import axiosInstance from '@/shared/lib/axios'

const { mockGetToken, mockRemoveToken, mockDispatch } = vi.hoisted(() => ({
  mockGetToken: vi.fn(),
  mockRemoveToken: vi.fn(),
  mockDispatch: vi.fn(),
}))

vi.mock('@/features/auth/services/tokenStorage', () => ({
  getToken: mockGetToken,
  removeToken: mockRemoveToken,
}))

vi.mock('@/app/store/store', () => ({
  store: {
    dispatch: mockDispatch,
  },
}))

vi.mock('@/features/auth/store/authSlice', () => ({
  setStatus: vi.fn((status) => ({
    type: 'auth/setStatus',
    payload: status,
  })),
}))

describe('Axios network behavior', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockGetToken.mockReturnValue(null)

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    })

    window.history.replaceState({}, '', '/login')
  })

  it('rejects requests immediately when the browser is offline', async () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })

    const adapter = vi.fn()

    await expect(axiosInstance.get('/test', { adapter })).rejects.toMatchObject(
      {
        code: AxiosError.ERR_NETWORK,
        message: 'No internet connection',
      },
    )

    expect(adapter).not.toHaveBeenCalled()
  })

  it('reports pending requests as network errors when the browser goes offline', async () => {
    const adapter = vi.fn<AxiosAdapter>(
      (config) =>
        new Promise((_, reject) => {
          const signal = config.signal as AbortSignal | undefined

          if (!signal) {
            reject(new Error('Missing request signal'))
            return
          }

          signal.addEventListener(
            'abort',
            () => {
              reject(
                new AxiosError(
                  'Request aborted',
                  AxiosError.ERR_CANCELED,
                  config,
                ),
              )
            },
            { once: true },
          )
        }),
    )

    const request = axiosInstance.get('/test', { adapter })

    await vi.waitFor(() => {
      expect(adapter).toHaveBeenCalledOnce()
    })

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })

    window.dispatchEvent(new Event('offline'))

    await expect(request).rejects.toMatchObject({
      code: AxiosError.ERR_NETWORK,
      message: 'No internet connection',
    })
  })

  it('preserves the original AbortSignal cancellation', async () => {
    const controller = new AbortController()

    const adapter = vi.fn<AxiosAdapter>(
      (config) =>
        new Promise((_, reject) => {
          const signal = config.signal as AbortSignal | undefined

          if (!signal) {
            reject(new Error('Missing request signal'))
            return
          }

          signal.addEventListener(
            'abort',
            () => {
              reject(
                new AxiosError(
                  'Request aborted',
                  AxiosError.ERR_CANCELED,
                  config,
                ),
              )
            },
            { once: true },
          )
        }),
    )

    const request = axiosInstance.get('/test', {
      adapter,
      signal: controller.signal,
    })

    await vi.waitFor(() => {
      expect(adapter).toHaveBeenCalledOnce()
    })

    controller.abort()

    await expect(request).rejects.toMatchObject({
      code: AxiosError.ERR_CANCELED,
    })
  })

  it('allows successful requests while online', async () => {
    const adapter: AxiosAdapter = async (config) => ({
      data: { success: true },
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config,
    })

    const response = await axiosInstance.get('/test', { adapter })

    expect(response.data).toEqual({ success: true })
  })

  it('preserves the existing unauthorized response behavior', async () => {
    const adapter: AxiosAdapter = async (config) => {
      const error = new AxiosError(
        'Unauthorized',
        AxiosError.ERR_BAD_REQUEST,
        config,
      )

      error.response = {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: new AxiosHeaders(),
        config,
      }

      throw error
    }

    await expect(
      axiosInstance.get('/protected', { adapter }),
    ).rejects.toMatchObject({
      response: {
        status: 401,
      },
    })

    expect(mockRemoveToken).toHaveBeenCalledOnce()
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'auth/setStatus',
      payload: 'unauthenticated',
    })
  })
})
