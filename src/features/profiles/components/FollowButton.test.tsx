
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import FollowButton from '@/features/profiles/components/FollowButton'

describe('FollowButton', () => {
  it('renders Follow when the user is not followed', () => {
    render(
      <FollowButton
        userName="Ahmed"
        isFollowing={false}
        onToggle={vi.fn()}
      />,
    )

    const button = screen.getByRole('button', {
      name: 'Follow Ahmed',
    })

    expect(button).toHaveTextContent('Follow')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button).toBeEnabled()
  })

  it('renders Following when the user is followed', () => {
    render(
      <FollowButton
        userName="Ahmed"
        isFollowing={true}
        onToggle={vi.fn()}
      />,
    )

    const button = screen.getByRole('button', {
      name: 'Unfollow Ahmed',
    })

    expect(button).toHaveTextContent('Following')
    expect(button).toHaveAttribute('aria-pressed', 'true')
  })

  it('renders Please wait and disables the button while pending', () => {
    render(
      <FollowButton
        userName="Ahmed"
        isFollowing={false}
        isPending={true}
        onToggle={vi.fn()}
      />,
    )

    const button = screen.getByRole('button', {
      name: 'Follow Ahmed',
    })

    expect(button).toHaveTextContent('Please wait...')
    expect(button).toBeDisabled()
  })

  it('calls onToggle when the button is clicked', () => {
    const onToggle = vi.fn()

    render(
      <FollowButton
        userName="Ahmed"
        isFollowing={false}
        onToggle={onToggle}
      />,
    )

    fireEvent.click(screen.getByRole('button', {
      name: 'Follow Ahmed',
    }))

    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('does not call onToggle when the button is disabled', () => {
    const onToggle = vi.fn()

    render(
      <FollowButton
        userName="Ahmed"
        isFollowing={false}
        isPending={true}
        onToggle={onToggle}
      />,
    )

    fireEvent.click(screen.getByRole('button', {
      name: 'Follow Ahmed',
    }))

    expect(onToggle).not.toHaveBeenCalled()
  })
})
