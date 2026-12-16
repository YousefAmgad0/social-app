import { useRef, useState } from 'react'
import { toast } from 'sonner'

import ConfirmDialog from '@/features/posts/components/ConfirmDialog'
import EditCommentDialog from '@/features/posts/components/EditCommentDialog'
import PostActionsMenu from '@/features/posts/components/PostActionsMenu'
import { useDeleteComment } from '@/features/posts/hooks/useDeleteComment'
import type { PostComment } from '@/features/posts/types/post.types'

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

  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const deleteCommentMutation = useDeleteComment()

  const author = comment.commentCreator
  const isOwner = Boolean(currentUserId && author._id === currentUserId)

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
        onError: () => {
          toast.error('Failed to delete comment. Please try again.')
        },
      },
    )
  }

  return (
    <>
      <article className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
        <header className="flex items-center gap-3">
          {author.photo ? (
            <img
              src={author.photo}
              alt={`${author.name}'s profile`}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div
              aria-label={`${author.name}'s initials`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
            >
              {getInitials(author.name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {author.name}
            </h3>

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
          <img
            src={comment.image}
            alt={`Image attached by ${author.name}`}
            loading="lazy"
            className="mt-3 max-h-[350px] w-full rounded-lg object-cover"
          />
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
