
import { z } from 'zod'

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',')

export const imageSchema = z
  .instanceof(File)
  .refine(
    (file) => ALLOWED_IMAGE_TYPES.includes(file.type),
    'Please select a JPEG, PNG, or WebP image.',
  )
  .refine(
    (file) => file.size <= MAX_IMAGE_SIZE,
    'Image size must not exceed 5 MB.',
  )
