import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AxiosError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import SharePostDialog from '@/features/posts/components/SharePostDialog'

const { mutateMock, isPendingMock } = vi.hoisted(() => ({
  mutateMock: vi.fn(),
  isPendingMock: { value: false },
}))

vi.mock('@/features/posts/hooks/useSharePost', () => ({
  useSharePost: () => ({
    mutate: mutateMock,
    isPending: isPendingMock.value,
  }),
}))

const onOpenChange = vi.fn()
const onShareResult = vi.fn()
const focusMock = vi.fn()

const returnFocusRef = {
  current: {
    focus: focusMock,
  },
} as unknown as React.RefObject<HTMLButtonElement | null>

function renderSharePostDialog() {
  return render(
    <SharePostDialog
      postId="post-1"
      open
      onOpenChange={onOpenChange}
      onShareResult={onShareResult}
      returnFocusRef={returnFocusRef}
    />,
  )
}

describe('SharePostDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    isPendingMock.value = false

    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  })

  it('renders an accessible share dialog', () => {
    renderSharePostDialog()

    expect(
      screen.getByRole('dialog', { name: 'Share post' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('textbox', { name: 'Add a message' }),
    ).toBeInTheDocument()
  })

  it('disables Share when the message is empty', () => {
    renderSharePostDialog()

    expect(screen.getByRole('button', { name: 'Share' })).toBeDisabled()
  })

  it('submits the trimmed message with the post ID', async () => {
    renderSharePostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Add a message' }), {
      target: { value: '  My thoughts about this post  ' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledTimes(1)
    })

    expect(mutateMock).toHaveBeenCalledWith(
      {
        postId: 'post-1',
        input: {
          body: 'My thoughts about this post',
        },
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )
  })

  it('closes and reports success after a successful share', async () => {
    mutateMock.mockImplementation((_variables, options) => {
      options.onSuccess()
    })

    renderSharePostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Add a message' }), {
      target: { value: 'My shared post' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))

    await waitFor(() => {
      expect(onShareResult).toHaveBeenCalledWith('success')
    })

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(focusMock).toHaveBeenCalledTimes(1)
  })

  it('reports already-shared when the API returns 409', async () => {
    mutateMock.mockImplementation((_variables, options) => {
      const error = Object.assign(new AxiosError('Conflict'), {
        response: {
          status: 409,
        },
      })

      options.onError(error)
    })

    renderSharePostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Add a message' }), {
      target: { value: 'My shared post' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))

    await waitFor(() => {
      expect(onShareResult).toHaveBeenCalledWith('already-shared')
    })

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('reports a generic error when sharing fails', async () => {
    mutateMock.mockImplementation((_variables, options) => {
      options.onError(new Error('Network error'))
    })

    renderSharePostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Add a message' }), {
      target: { value: 'My shared post' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))

    await waitFor(() => {
      expect(onShareResult).toHaveBeenCalledWith('error')
    })

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('keeps the dialog open and preserves the message when offline', async () => {
    mutateMock.mockImplementation((_variables, options) => {
      options.onError(
        new AxiosError('No internet connection', AxiosError.ERR_NETWORK),
      )
    })

    renderSharePostDialog()

    const dialog = screen.getByRole('dialog', { name: 'Share post' })
    const message = 'My message to share'

    fireEvent.change(screen.getByRole('textbox', { name: 'Add a message' }), {
      target: { value: message },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledTimes(1)
    })

    expect(dialog).toHaveAttribute('open')
    expect(screen.getByRole('textbox', { name: 'Add a message' })).toHaveValue(
      message,
    )

    expect(onShareResult).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(focusMock).not.toHaveBeenCalled()
  })

  it('closes and restores focus when clicking Cancel', () => {
    renderSharePostDialog()

    const dialog = screen.getByRole('dialog', { name: 'Share post' })

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(dialog).not.toHaveAttribute('open')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onShareResult).not.toHaveBeenCalled()
    expect(focusMock).toHaveBeenCalledTimes(1)
  })

  it('prevents closing with Escape while sharing is pending', () => {
    isPendingMock.value = true

    renderSharePostDialog()

    const dialog = screen.getByRole('dialog', { name: 'Share post' })

    const cancelEvent = new Event('cancel', {
      bubbles: false,
      cancelable: true,
    })

    fireEvent(dialog, cancelEvent)

    expect(cancelEvent.defaultPrevented).toBe(true)
    expect(dialog).toHaveAttribute('open')
    expect(onOpenChange).not.toHaveBeenCalled()

    expect(
      screen.getByRole('textbox', { name: 'Add a message' }),
    ).toBeDisabled()

    expect(screen.getByRole('button', { name: 'Sharing...' })).toBeDisabled()
  })
})
