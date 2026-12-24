import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import ConfirmDialog from '@/features/posts/components/ConfirmDialog'
import EditCommentDialog from '@/features/posts/components/EditCommentDialog'
import ImageLightbox from '@/features/posts/components/ImageLightbox'
import PostActionsMenu from '@/features/posts/components/PostActionsMenu'
import RepliesList from '@/features/posts/components/RepliesList'
import { useDeleteComment } from '@/features/posts/hooks/useDeleteComment'
import { useLikeComment } from '@/features/posts/hooks/useLikeComment'
import type { PostComment } from '@/features/posts/types/post.types'
import { isNetworkError } from '@/shared/lib/networkError'

interface CommentCardProps {
  comment: PostComment
  postId: string
  currentUserId?: string
}

function formatCommentDate(date: string): string {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown date'
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate)
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function CommentCard({ comment, postId, currentUserId }: CommentCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isRepliesOpen, setIsRepliesOpen] = useState(false)

  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const deleteCommentMutation = useDeleteComment()
  const likeCommentMutation = useLikeComment()

  const author = comment.commentCreator
  const isOwner = Boolean(currentUserId && author._id === currentUserId)
  const isLiked = Boolean(
    currentUserId && comment.likes.includes(currentUserId),
  )
  const likesCount = comment.likes.length

  function handleLike() {
    if (!currentUserId) {
      return
    }

    likeCommentMutation.mutate(
      {
        postId,
        commentId: comment._id,
      },
      {
        onError: (error) => {
          if (isNetworkError(error)) {
            return
          }

          toast.error('Failed to update comment like. Please try again.')
        },
      },
    )
  }

  function handleDelete() {
    deleteCommentMutation.mutate(
      {
        postId,
        commentId: comment._id,
      },
      {
        onSuccess: () => {
          toast.success('Comment deleted successfully')
          setIsDeleteOpen(false)
        },
        onError: (error) => {
          if (isNetworkError(error)) {
            return
          }

          toast.error('Failed to delete comment. Please try again.')
        },
      },
    )
  }

  return (
    <>
      <article className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
        <header className="flex items-center gap-3">
          <Link
            to={`/users/${author._id}`}
            aria-label={`View ${author.name}'s profile`}
            className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {author.photo ? (
              <img
                src={author.photo}
                alt={`${author.name}'s profile`}
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
              >
                {getInitials(author.name)}
              </div>
            )}
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              to={`/users/${author._id}`}
              className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-100"
            >
              {author.name}
            </Link>

            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              @{author.username}
            </p>

            <time
              dateTime={comment.createdAt}
              className="text-xs text-slate-500 dark:text-slate-400"
            >
              {formatCommentDate(comment.createdAt)}
            </time>
          </div>

          {isOwner && (
            <PostActionsMenu
              buttonRef={menuButtonRef}
              itemLabel="comment"
              onEdit={() => setIsEditOpen(true)}
              onDelete={() => setIsDeleteOpen(true)}
            />
          )}
        </header>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800 dark:text-slate-200">
          {comment.content}
        </p>

        {comment.image && (
          <ImageLightbox
            src={comment.image}
            alt={`Image attached by ${author.name}`}
            className="mt-3 max-h-[350px]"
          />
        )}

        <footer className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-3 text-sm dark:border-slate-700">
          <button
            type="button"
            onClick={handleLike}
            disabled={!currentUserId || likeCommentMutation.isPending}
            aria-pressed={isLiked}
            className={`font-medium transition hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              isLiked
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {likeCommentMutation.isPending
              ? 'Updating...'
              : isLiked
                ? 'Unlike'
                : 'Like'}
          </button>

          <span
            aria-label={`${likesCount} ${likesCount === 1 ? 'like' : 'likes'}`}
            className="text-slate-500 dark:text-slate-400"
          >
            {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
          </span>

          <button
            type="button"
            onClick={() => setIsRepliesOpen((previous) => !previous)}
            aria-expanded={isRepliesOpen}
            className="font-medium text-indigo-600 transition hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            {isRepliesOpen
              ? 'Hide Replies'
              : comment.repliesCount > 0
                ? `View Replies (${comment.repliesCount})`
                : 'Reply'}
          </button>
        </footer>

        {isRepliesOpen && (
          <RepliesList postId={postId} commentId={comment._id} />
        )}
      </article>

      {isOwner && (
        <>
          <EditCommentDialog
            comment={comment}
            postId={postId}
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
            returnFocusRef={menuButtonRef}
          />

          <ConfirmDialog
            open={isDeleteOpen}
            title="Delete comment?"
            description="This action cannot be undone. Are you sure you want to delete this comment?"
            confirmLabel="Delete comment"
            isPending={deleteCommentMutation.isPending}
            onConfirm={handleDelete}
            onOpenChange={setIsDeleteOpen}
            returnFocusRef={menuButtonRef}
          />
        </>
      )}
    </>
  )
}

export default CommentCard
