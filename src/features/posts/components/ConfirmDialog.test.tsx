import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import ConfirmDialog from '@/features/posts/components/ConfirmDialog'

const onConfirm = vi.fn()
const onOpenChange = vi.fn()
const focusMock = vi.fn()

const returnFocusRef = {
  current: {
    focus: focusMock,
  },
} as unknown as React.RefObject<HTMLButtonElement | null>

function renderConfirmDialog(isPending = false) {
  return render(
    <ConfirmDialog
      open
      title="Delete post?"
      description="This action cannot be undone."
      confirmLabel="Delete"
      isPending={isPending}
      onConfirm={onConfirm}
      onOpenChange={onOpenChange}
      returnFocusRef={returnFocusRef}
    />,
  )
}

describe('ConfirmDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  })

  it('renders an accessible alert dialog', () => {
    renderConfirmDialog()

    expect(
      screen.getByRole('alertdialog', {
        name: 'Delete post?',
        description: 'This action cannot be undone.',
      }),
    ).toBeInTheDocument()
  })

  it('calls onConfirm when clicking the confirm button', () => {
    renderConfirmDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('closes the dialog and restores focus when clicking Cancel', () => {
    renderConfirmDialog()

    const dialog = screen.getByRole('alertdialog')

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(dialog).not.toHaveAttribute('open')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(focusMock).toHaveBeenCalledTimes(1)
  })

  it('prevents closing with Escape while the action is pending', () => {
    renderConfirmDialog(true)

    const dialog = screen.getByRole('alertdialog')
    const cancelEvent = new Event('cancel', {
      bubbles: false,
      cancelable: true,
    })

    fireEvent(dialog, cancelEvent)

    expect(cancelEvent.defaultPrevented).toBe(true)
    expect(dialog).toHaveAttribute('open')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('disables both actions while the action is pending', () => {
    renderConfirmDialog(true)

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Deleting...' })).toBeDisabled()
  })
})
