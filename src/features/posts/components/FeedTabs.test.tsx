import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import FeedTabs from '@/features/posts/components/FeedTabs'

describe('FeedTabs', () => {
  it('marks only the active tab as selected and tabbable', () => {
    render(<FeedTabs activeTab="all" onTabChange={vi.fn()} />)

    const forYouTab = screen.getByRole('tab', { name: 'For You' })
    const followingTab = screen.getByRole('tab', { name: 'Following' })

    expect(forYouTab).toHaveAttribute('aria-selected', 'true')
    expect(forYouTab).toHaveAttribute('tabindex', '0')

    expect(followingTab).toHaveAttribute('aria-selected', 'false')
    expect(followingTab).toHaveAttribute('tabindex', '-1')
  })

  it('moves focus to the next tab with ArrowRight', () => {
    const onTabChange = vi.fn()

    render(<FeedTabs activeTab="all" onTabChange={onTabChange} />)

    const followingTab = screen.getByRole('tab', { name: 'Following' })

    fireEvent.keyDown(screen.getByRole('tab', { name: 'For You' }), {
      key: 'ArrowRight',
    })

    expect(onTabChange).toHaveBeenCalledWith('following')
    expect(followingTab).toHaveFocus()
  })

  it('wraps to the last tab with ArrowLeft', () => {
    const onTabChange = vi.fn()

    render(<FeedTabs activeTab="all" onTabChange={onTabChange} />)

    const followingTab = screen.getByRole('tab', { name: 'Following' })

    fireEvent.keyDown(screen.getByRole('tab', { name: 'For You' }), {
      key: 'ArrowLeft',
    })

    expect(onTabChange).toHaveBeenCalledWith('following')
    expect(followingTab).toHaveFocus()
  })

  it('moves to the first tab with Home', () => {
    const onTabChange = vi.fn()

    render(<FeedTabs activeTab="following" onTabChange={onTabChange} />)

    const forYouTab = screen.getByRole('tab', { name: 'For You' })

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Following' }), {
      key: 'Home',
    })

    expect(onTabChange).toHaveBeenCalledWith('all')
    expect(forYouTab).toHaveFocus()
  })

  it('moves to the last tab with End', () => {
    const onTabChange = vi.fn()

    render(<FeedTabs activeTab="all" onTabChange={onTabChange} />)

    const followingTab = screen.getByRole('tab', { name: 'Following' })

    fireEvent.keyDown(screen.getByRole('tab', { name: 'For You' }), {
      key: 'End',
    })

    expect(onTabChange).toHaveBeenCalledWith('following')
    expect(followingTab).toHaveFocus()
  })
})
