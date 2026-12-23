import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import SettingsPage from '@/features/settings/pages/SettingsPage'

const { mockMutate, mockUploadState, mockToastError, mockToastSuccess } =
  vi.hoisted(() => ({
    mockMutate: vi.fn(),
    mockUploadState: {
      isPending: false,
    },
    mockToastError: vi.fn(),
    mockToastSuccess: vi.fn(),
  }))

vi.mock('@/features/auth/hooks/useRestoreSession', () => ({
  useRestoreSession: () => ({
    user: {
      name: 'Test User',
      username: 'testuser',
      photo: 'https://example.com/profile.jpg',
    },
  }),
}))

vi.mock('@/features/auth/hooks/useUploadProfilePhoto', () => ({
  useUploadProfilePhoto: () => ({
    mutate: mockMutate,
    isPending: mockUploadState.isPending,
  }),
}))

vi.mock('@/shared/hooks/useDocumentTitle', () => ({
  default: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    error: mockToastError,
    success: mockToastSuccess,
  },
}))

function selectPhoto(container: HTMLElement) {
  const fileInput = container.querySelector('input[type="file"]')

  if (!fileInput) {
    throw new Error('File input was not found')
  }

  const photo = new File(['image content'], 'avatar.png', {
    type: 'image/png',
  })

  fireEvent.change(fileInput, {
    target: {
      files: [photo],
    },
  })

  return photo
}

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUploadState.isPending = false

    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:test-photo'),
      revokeObjectURL: vi.fn(),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('provides an accessible name for the profile photo file input', () => {
    render(<SettingsPage />)

    expect(screen.getByLabelText('Choose a profile photo')).toHaveAttribute(
      'type',
      'file',
    )
  })

  it('disables the file input while uploading', () => {
    mockUploadState.isPending = true

    const { container } = render(<SettingsPage />)

    const fileInput = container.querySelector('input[type="file"]')

    expect(fileInput).toBeDisabled()
  })

  it('enables the file input again after uploading finishes', () => {
    mockUploadState.isPending = true

    const { container, rerender } = render(<SettingsPage />)

    let fileInput = container.querySelector('input[type="file"]')

    expect(fileInput).toBeDisabled()

    mockUploadState.isPending = false

    rerender(<SettingsPage />)

    fileInput = container.querySelector('input[type="file"]')

    expect(fileInput).toBeEnabled()
  })

  it('keeps the selected photo when uploading fails', () => {
    const { container } = render(<SettingsPage />)

    const photo = selectPhoto(container)

    fireEvent.click(screen.getByRole('button', { name: 'Upload Photo' }))

    expect(mockMutate).toHaveBeenCalledWith(
      photo,
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )

    const mutationOptions = mockMutate.mock.calls[0][1]

    mutationOptions.onError(new Error('Upload failed'))

    expect(mockToastError).toHaveBeenCalledWith(
      'Failed to upload profile photo',
    )

    expect(screen.getByRole('button', { name: 'Upload Photo' })).toBeEnabled()
  })

  it('clears the selected photo when uploading succeeds', () => {
    const { container } = render(<SettingsPage />)

    selectPhoto(container)

    fireEvent.click(screen.getByRole('button', { name: 'Upload Photo' }))

    const mutationOptions = mockMutate.mock.calls[0][1]

    act(() => {
      mutationOptions.onSuccess()
    })

    expect(mockToastSuccess).toHaveBeenCalledWith(
      'Profile photo updated successfully',
    )

    expect(screen.getByRole('button', { name: 'Upload Photo' })).toBeDisabled()
  })
})
