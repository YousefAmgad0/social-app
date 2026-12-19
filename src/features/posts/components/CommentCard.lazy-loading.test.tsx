import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import CommentCard from '@/features/posts/components/CommentCard'
import { getCommentReplies } from '@/features/posts/services/postsService'
import type { PostComment } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/services/postsService', () => ({
  getCommentReplies: vi.fn(),
}))

vi.mock('@/features/posts/components/ReplyCard', () => ({
  default: ({ reply }: { reply: { content: string } }) => (
    <article>{reply.content}</article>
  ),
}))

vi.mock('@/features/posts/components/AddReplyForm', () => ({
  default: () => <div>Reply form</div>,
}))

vi.mock('@/features/posts/hooks/useDeleteComment', () => ({
  useDeleteComment: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}))

vi.mock('@/features/posts/hooks/useLikeComment', () => ({
  useLikeComment: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}))

vi.mock('@/features/posts/components/PostActionsMenu', () => ({
  default: () => null,
}))

vi.mock('@/features/posts/components/ConfirmDialog', () => ({
  default: () => null,
}))

vi.mock('@/features/posts/components/EditCommentDialog', () => ({
  default: () => null,
}))

const mockedGetCommentReplies = vi.mocked(getCommentReplies)

const testComment = {
  _id: 'comment-1',
  content: 'Test comment',
  commentCreator: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: '',
  },
  post: 'post-1',
  parentComment: null,
  likes: [],
  createdAt: '2026-12-16T12:00:00.000Z',
  repliesCount: 1,
} satisfies PostComment

function renderCommentCard() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <CommentCard comment={testComment} postId="post-1" />
      </QueryClientProvider>
    </MemoryRouter>,
  )
}

describe('CommentCard replies lazy loading', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockedGetCommentReplies.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        replies: [],
      },
      meta: {
        pagination: {
          currentPage: 1,
          limit: 10,
          total: 0,
          numberOfPages: 0,
        },
      },
    })
  })

  it('does not fetch replies until the user opens them', () => {
    renderCommentCard()

    expect(mockedGetCommentReplies).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'View Replies (1)' }))

    expect(mockedGetCommentReplies).toHaveBeenCalledWith(
      'post-1',
      'comment-1',
      1,
      10,
    )
  })
})
