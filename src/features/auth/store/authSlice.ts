
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

type AuthStatus = 'idle' | 'authenticated' | 'unauthenticated'

interface AuthState {
  status: AuthStatus
}

const initialState: AuthState = {
  status: 'idle',
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setStatus(state, action: PayloadAction<AuthStatus>) {
      state.status = action.payload
    },
  },
})

export const { setStatus } = authSlice.actions

export default authSlice.reducer
