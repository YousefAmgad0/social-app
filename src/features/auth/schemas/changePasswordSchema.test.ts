
import { describe, expect, it } from 'vitest'

import { changePasswordSchema } from './changePasswordSchema'

describe('changePasswordSchema', () => {
  it('should reject an empty current password', () => {
    const result = changePasswordSchema.safeParse({
      password: '',
      newPassword: 'NewPassword123',
      confirmNewPassword: 'NewPassword123',
    })

    expect(result.success).toBe(false)
  })

  it('should reject an empty new password', () => {
    const result = changePasswordSchema.safeParse({
      password: 'CurrentPassword123',
      newPassword: '',
      confirmNewPassword: '',
    })

    expect(result.success).toBe(false)
  })

  it('should reject an empty confirmation password', () => {
    const result = changePasswordSchema.safeParse({
      password: 'CurrentPassword123',
      newPassword: 'NewPassword123',
      confirmNewPassword: '',
    })

    expect(result.success).toBe(false)
  })

  it('should reject the same current and new password', () => {
    const result = changePasswordSchema.safeParse({
      password: 'Password123',
      newPassword: 'Password123',
      confirmNewPassword: 'Password123',
    })

    expect(result.success).toBe(false)

    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ['newPassword'],
          message: 'New password must be different from current password',
        }),
      )
    }
  })

  it('should reject passwords that do not match', () => {
    const result = changePasswordSchema.safeParse({
      password: 'CurrentPassword123',
      newPassword: 'NewPassword123',
      confirmNewPassword: 'DifferentPassword123',
    })

    expect(result.success).toBe(false)

    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ['confirmNewPassword'],
          message: 'Passwords do not match',
        }),
      )
    }
  })

  it('should accept valid change password data', () => {
    const result = changePasswordSchema.safeParse({
      password: 'CurrentPassword123',
      newPassword: 'NewPassword123',
      confirmNewPassword: 'NewPassword123',
    })

    expect(result.success).toBe(true)
  })
})
