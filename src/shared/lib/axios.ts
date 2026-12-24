import axios, { AxiosError } from 'axios'

import { getToken, removeToken } from '@/features/auth/services/tokenStorage'
import { store } from '@/app/store/store'
import { setStatus } from '@/features/auth/store/authSlice'

// Track requests that are currently in progress.
const pendingControllers = new Set<AbortController>()

// Identify requests aborted specifically because the browser went offline.
const offlineAbortSignals = new WeakSet<AbortSignal>()

// Store cleanup functions for each request signal.
const cleanupBySignal = new WeakMap<AbortSignal, () => void>()

// Abort active requests and mark their signals as offline-related.
function abortPendingRequests() {
  pendingControllers.forEach((controller) => {
    offlineAbortSignals.add(controller.signal)
    controller.abort()
  })
}

window.addEventListener('offline', abortPendingRequests)

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
})

// Remove a completed request from the pending registry.
function cleanupRequest(signal?: AbortSignal) {
  if (!signal) {
    return
  }

  const cleanup = cleanupBySignal.get(signal)

  if (cleanup) {
    cleanup()
    cleanupBySignal.delete(signal)
  }
}

// Add authentication and a request-specific cancellation signal.
axiosInstance.interceptors.request.use((config) => {
  if (!navigator.onLine) {
    throw new AxiosError(
      'No internet connection',
      AxiosError.ERR_NETWORK,
      config,
    )
  }

  const controller = new AbortController()
  const originalSignal = config.signal as AbortSignal | undefined

  // Preserve cancellation requested by the original caller.
  const handleOriginalAbort = () => {
    controller.abort()
  }

  if (originalSignal?.aborted) {
    controller.abort()
  } else {
    originalSignal?.addEventListener('abort', handleOriginalAbort, {
      once: true,
    })
  }

  pendingControllers.add(controller)

  cleanupBySignal.set(controller.signal, () => {
    pendingControllers.delete(controller)
    originalSignal?.removeEventListener('abort', handleOriginalAbort)
  })

  config.signal = controller.signal

  const token = getToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Clean up request tracking and normalize offline cancellations.
axiosInstance.interceptors.response.use(
  (response) => {
    cleanupRequest(response.config.signal as AbortSignal | undefined)

    return response
  },
  (error) => {
    const requestSignal = error.config?.signal as AbortSignal | undefined
    const wasAbortedOffline = requestSignal
      ? offlineAbortSignals.has(requestSignal)
      : false

    cleanupRequest(requestSignal)

    if (wasAbortedOffline && error.config) {
      error = new AxiosError(
        'No internet connection',
        AxiosError.ERR_NETWORK,
        error.config,
        error.request,
        error.response,
      )
    }

    const status = error.response?.status
    const requestUrl = error.config?.url ?? ''

    const isAuthRequest =
      requestUrl.endsWith('/users/signin') ||
      requestUrl.endsWith('/users/signup')

    if (status === 401 && !isAuthRequest) {
      removeToken()
      store.dispatch(setStatus('unauthenticated'))

      if (window.location.pathname !== '/login') {
        window.location.replace('/login')
      }
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
