import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import authReducer from '@/features/auth/store/authSlice'
import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
function renderProtectedRoute(
  status: 'idle' | 'authenticated' | 'unauthenticated',
) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
    preloadedState: {
      auth: {
        status,
      },
    },
  })

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<h1>Protected Content</h1>} />
          </Route>

          <Route path="/login" element={<h1>Login Page</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('ProtectedRoute', () => {
  it('should show loading while auth status is idle', () => {
    renderProtectedRoute('idle')

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByText('Restoring session...')).toBeInTheDocument()
  })

  it('should redirect unauthenticated users to login', () => {
    renderProtectedRoute('unauthenticated')

    expect(
      screen.getByRole('heading', { name: 'Login Page' }),
    ).toBeInTheDocument()
  })

  it('should show protected content to authenticated users', () => {
    renderProtectedRoute('authenticated')

    expect(
      screen.getByRole('heading', { name: 'Protected Content' }),
    ).toBeInTheDocument()
  })
})
