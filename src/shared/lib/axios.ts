import axios from 'axios'

import { getToken, removeToken } from '@/features/auth/services/tokenStorage'
import { store } from '@/app/store/store'
import { setStatus } from '@/features/auth/store/authSlice'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
})

// Add the authentication token to each request when available.
axiosInstance.interceptors.request.use((config) => {
  const token = getToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Handle unauthorized responses.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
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
