import { z } from 'zod'

export const signupSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required'),

    username: z
      .string()
      .trim()
      .regex(
        /^[a-z0-9_]{3,30}$/,
        'Username must be 3-30 characters and contain only lowercase letters, numbers, or underscores',
      ),

    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),

    dateOfBirth: z.string().min(1, 'Date of birth is required'),

    gender: z.string().min(1, 'Please select your gender'),

    password: z
      .string()
      .regex(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        'Password must contain uppercase, lowercase, number, special character, and at least 8 characters',
      ),

    rePassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((values) => values.password === values.rePassword, {
    message: 'Passwords do not match',
    path: ['rePassword'],
  })

export type SignupFormValues = z.infer<typeof signupSchema>
