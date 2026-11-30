/*
مسؤوليته هتكون 3 عمليات فقط:
- getToken() لقراءة الـ Token.
- setToken(token) لحفظه.
- removeToken() لمسحه.
*/

const TOKEN_KEY = 'social_app_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}
