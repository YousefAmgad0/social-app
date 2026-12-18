
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import ReplyCard from '@/features/posts/components/ReplyCard'
import type { Reply } from '@/features/posts/types/post.types'

const testReply = {
  _id: 'reply-1',
  id: 'reply-1',
  content: 'This is a test reply',
  commentCreator: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: 'https://example.com/profile.jpg',
  },
  post: 'post-1',
  parentComment: 'comment-1',
  likes: [],
  createdAt: '2026-12-16T12:00:00.000Z',
  likesCount: 0,
  isReply: true,
} satisfies Reply

describe('ReplyCard', () => {
  it('displays the reply author, username, date, and content', () => {
    render(<ReplyCard reply={testReply} />)

    expect(screen.getByRole('heading', { name: 'John Doe' })).toBeInTheDocument()
    expect(screen.getByText('@johndoe')).toBeInTheDocument()
    expect(screen.getByText('This is a test reply')).toBeInTheDocument()

    expect(screen.getByRole('time')).toHaveAttribute(
      'dateTime',
      testReply.createdAt,
    )
  })

  it('displays the author profile photo when available', () => {
    render(<ReplyCard reply={testReply} />)

    expect(screen.getByAltText("John Doe's profile")).toHaveAttribute(
      'src',
      testReply.commentCreator.photo,
    )
  })

  it('displays author initials when the profile photo is missing', () => {
    const replyWithoutPhoto = {
      ...testReply,
      commentCreator: {
        ...testReply.commentCreator,
        photo: '',
      },
    }

    render(<ReplyCard reply={replyWithoutPhoto} />)

    expect(screen.getByLabelText("John Doe's initials")).toHaveTextContent('JD')
  })

  it('displays the attached image when available', () => {
    const replyWithImage = {
      ...testReply,
      image: 'https://example.com/reply.jpg',
    }

    render(<ReplyCard reply={replyWithImage} />)

    expect(screen.getByAltText('Image attached by John Doe')).toHaveAttribute(
      'src',
      'https://example.com/reply.jpg',
    )
  })

  it('does not render an attached image when no image exists', () => {
    render(<ReplyCard reply={testReply} />)

    expect(
      screen.queryByAltText('Image attached by John Doe'),
    ).not.toBeInTheDocument()
  })
})
