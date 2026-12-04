
import { describe, expect, it } from 'vitest'

import { loginSchema } from './loginSchema'

describe('loginSchema', () => {
  it('should reject an empty email', () => {
    const result = loginSchema.safeParse({
      email: '',
      password: 'Password123',
    })

    expect(result.success).toBe(false)
  })

  it('should reject an invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'invalid-email',
      password: 'Password123',
    })

    expect(result.success).toBe(false)
  })

  it('should reject an empty password', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '',
    })

    expect(result.success).toBe(false)
  })

  it('should accept valid credentials', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: 'Password123',
    })

    expect(result.success).toBe(true)
  })

  it('should trim whitespace from email', () => {
    const result = loginSchema.safeParse({
      email: ' test@example.com ',
      password: 'Password123',
    })

    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data.email).toBe('test@example.com')
    }
  })
})
