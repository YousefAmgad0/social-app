import axiosInstance from '@/shared/lib/axios'
import type {
  AuthResponse,
  ProfileResponse,
  LoginCredentials,
  SignupCredentials,
} from '@/features/auth/types/auth.types'

export async function signup(data: SignupCredentials) {
  const response = await axiosInstance.post<AuthResponse>('/users/signup', data)

  return response.data
}

export async function login(credentials: LoginCredentials) {
  const response = await axiosInstance.post<AuthResponse>(
    '/users/signin',
    credentials,
  )

  return response.data
}

export async function getMyProfile() {
  const response = await axiosInstance.get<ProfileResponse>(
    '/users/profile-data',
  )

  return response.data
}
