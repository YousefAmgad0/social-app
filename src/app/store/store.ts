import { configureStore } from '@reduxjs/toolkit'
import uiReducer from '@/app/store/uiSlice'
import authReducer from '@/features/auth/store/authSlice'

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>

export type AppDispatch = typeof store.dispatch
