import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import ImageLightbox from '@/features/posts/components/ImageLightbox'

describe('ImageLightbox', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  })

  it('opens the image preview when clicking the image button', async () => {
    render(
      <ImageLightbox src="https://example.com/image.jpg" alt="Test image" />,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Open image: Test image',
      }),
    )

    const dialog = document.querySelector('dialog')

    await waitFor(() => {
      expect(dialog).toHaveAttribute('open')
    })

    const images = screen.getAllByRole('img', {
      name: 'Test image',
    })

    expect(images[1]).toHaveAttribute('src', 'https://example.com/image.jpg')
  })

  it('closes the preview when clicking the close button', async () => {
    render(
      <ImageLightbox src="https://example.com/image.jpg" alt="Test image" />,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Open image: Test image',
      }),
    )

    const dialog = document.querySelector('dialog')

    await waitFor(() => {
      expect(dialog).toHaveAttribute('open')
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Close image preview',
      }),
    )

    await waitFor(() => {
      expect(dialog).not.toHaveAttribute('open')
    })
  })

  it('returns focus to the image button after closing', async () => {
    render(
      <ImageLightbox src="https://example.com/image.jpg" alt="Test image" />,
    )

    const triggerButton = screen.getByRole('button', {
      name: 'Open image: Test image',
    })

    fireEvent.click(triggerButton)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Close image preview',
      }),
    )

    await waitFor(() => {
      expect(triggerButton).toHaveFocus()
    })
  })
})
