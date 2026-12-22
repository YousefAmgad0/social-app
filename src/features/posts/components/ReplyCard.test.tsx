import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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

function renderReplyCard(reply: Reply) {
  return render(
    <MemoryRouter>
      <ReplyCard reply={reply} />
    </MemoryRouter>,
  )
}

describe('ReplyCard', () => {
  it('displays the reply author, username, date, and content', () => {
    renderReplyCard(testReply)

    expect(screen.getByRole('link', { name: 'John Doe' })).toBeInTheDocument()

    expect(screen.getByText('@johndoe')).toBeInTheDocument()
    expect(screen.getByText('This is a test reply')).toBeInTheDocument()

    expect(screen.getByRole('time')).toHaveAttribute(
      'dateTime',
      testReply.createdAt,
    )
  })

  it('displays the author profile photo when available', () => {
    renderReplyCard(testReply)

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

    renderReplyCard(replyWithoutPhoto)

    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('displays the attached image when available', () => {
    const replyWithImage = {
      ...testReply,
      image: 'https://example.com/reply.jpg',
    }

    renderReplyCard(replyWithImage)

    const openImageButton = screen.getByRole('button', {
      name: 'Open image: Image attached by John Doe',
    })

    expect(openImageButton).toBeInTheDocument()

    expect(
      screen.getByRole('img', {
        name: 'Image attached by John Doe',
      }),
    ).toHaveAttribute('src', 'https://example.com/reply.jpg')
  })

  it('does not render an attached image when no image exists', () => {
    renderReplyCard(testReply)

    expect(
      screen.queryByRole('button', {
        name: 'Open image: Image attached by John Doe',
      }),
    ).not.toBeInTheDocument()
  })
})
