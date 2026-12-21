
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import FollowSuggestionsList from '@/features/profiles/components/FollowSuggestionsList'
import type { FollowSuggestion } from '@/features/profiles/types/profile.types'

const suggestions: FollowSuggestion[] = [
  {
    _id: 'user-1',
    name: 'Ahmed',
    username: 'ahmed',
    photo: 'https://example.com/ahmed.jpg',
    mutualFollowersCount: 2,
    followersCount: 15,
  },
  {
    _id: 'user-2',
    name: 'Mohamed',
    username: 'mohamed',
    photo: 'https://example.com/mohamed.jpg',
    mutualFollowersCount: 1,
    followersCount: 20,
  },
]

function renderSuggestions(
  props: Partial<React.ComponentProps<typeof FollowSuggestionsList>> = {},
) {
  const onFollow = props.onFollow ?? vi.fn()

  render(
    <MemoryRouter>
      <FollowSuggestionsList
        suggestions={suggestions}
        isPending={false}
        onFollow={onFollow}
        {...props}
      />
    </MemoryRouter>,
  )

  return { onFollow }
}

describe('FollowSuggestionsList', () => {
  it('renders suggested users and their information', () => {
    renderSuggestions()

    expect(
      screen.getByRole('heading', { name: 'Suggested People' }),
    ).toBeInTheDocument()

    expect(screen.getByText('Ahmed')).toBeInTheDocument()
    expect(screen.getByText('@ahmed')).toBeInTheDocument()
    expect(screen.getByText('2 mutual followers')).toBeInTheDocument()

    expect(screen.getByText('Mohamed')).toBeInTheDocument()
    expect(screen.getByText('@mohamed')).toBeInTheDocument()
  })

  it('links each user to their profile', () => {
    renderSuggestions()

    expect(
      screen.getByRole('link', { name: "View Ahmed's profile" }),
    ).toHaveAttribute('href', '/users/user-1')

    expect(
      screen.getByRole('link', { name: "View Mohamed's profile" }),
    ).toHaveAttribute('href', '/users/user-2')
  })

  it('calls onFollow with the selected user id', () => {
    const { onFollow } = renderSuggestions()

    fireEvent.click(
      screen.getByRole('button', { name: 'Follow Ahmed' }),
    )

    expect(onFollow).toHaveBeenCalledTimes(1)
    expect(onFollow).toHaveBeenCalledWith('user-1')
  })

  it('disables follow buttons while a request is pending', () => {
    renderSuggestions({ isPending: true })

    expect(
      screen.getByRole('button', { name: 'Follow Ahmed' }),
    ).toBeDisabled()

    expect(
      screen.getByRole('button', { name: 'Follow Mohamed' }),
    ).toBeDisabled()
  })

  it('renders an empty state when there are no suggestions', () => {
    renderSuggestions({ suggestions: [] })

    expect(
      screen.getByText('No suggestions available right now.'),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Follow Ahmed' }),
    ).not.toBeInTheDocument()
  })
})
