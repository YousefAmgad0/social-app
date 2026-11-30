
export interface AuthUser {
  _id: string
  name: string
  username: string
  email: string
  photo: string
  cover: string
}

export interface ProfileUser extends AuthUser {
  dateOfBirth: string
  gender: string
  bookmarks: unknown[]
  followers: unknown[]
  following: unknown[]
  createdAt: string
  followersCount: number
  followingCount: number
  bookmarksCount: number
  id: string
}

export interface AuthResponse {
  success: boolean
  message: string
  data: {
    token: string
    tokenType: string
    expiresIn: string
    user: AuthUser
  }
}

export interface ProfileResponse {
  success: boolean
  message: string
  data: {
    user: ProfileUser
  }
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupCredentials {
  name: string
  username: string
  email: string
  dateOfBirth: string
  gender: string
  password: string
  rePassword: string
}
