import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import ConfirmDialog from '@/features/posts/components/ConfirmDialog'
import EditPostDialog from '@/features/posts/components/EditPostDialog'
import PostActionsMenu from '@/features/posts/components/PostActionsMenu'
import { useDeletePost } from '@/features/posts/hooks/useDeletePost'
import { useLikePost } from '@/features/posts/hooks/useLikePost'
import type { Post } from '@/features/posts/types/post.types'

interface PostCardProps {
  post: Post
  currentUserId?: string
  onPostDeleted?: () => void
}

function formatPostDate(date: string): string {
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

function PostCard({ post, currentUserId, onPostDeleted }: PostCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const deletePostMutation = useDeletePost()
  const likePostMutation = useLikePost()

  const isOwner = Boolean(currentUserId && post.user._id === currentUserId)

  const isLiked = Boolean(currentUserId && post.likes.includes(currentUserId))

  function handleLike() {
    likePostMutation.mutate(post._id, {
      onError: () => {
        toast.error('Failed to update like. Please try again.')
      },
    })
  }

  function handleDelete() {
    deletePostMutation.mutate(post._id, {
      onSuccess: () => {
        toast.success('Post deleted successfully')
        setIsDeleteOpen(false)
        onPostDeleted?.()
      },
      onError: () => {
        toast.error('Failed to delete post. Please try again.')
      },
    })
  }

  return (
    <>
      <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5">
        <header className="flex items-center gap-3">
          {post.user.photo ? (
            <img
              src={post.user.photo}
              alt={`${post.user.name}'s profile`}
              className="h-11 w-11 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div
              aria-label={`${post.user.name}'s initials`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
            >
              {getInitials(post.user.name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold text-slate-900 dark:text-slate-100">
              {post.user.name}
            </h2>

            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
              @{post.user.username}
            </p>

            <Link
              to={`/posts/${post.id}`}
              className="text-xs text-slate-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-400"
            >
              <time dateTime={post.createdAt}>
                {formatPostDate(post.createdAt)}
              </time>
            </Link>
          </div>

          {isOwner && (
            <PostActionsMenu
              buttonRef={menuButtonRef}
              onEdit={() => setIsEditOpen(true)}
              onDelete={() => setIsDeleteOpen(true)}
            />
          )}
        </header>

        {post.body && (
          <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-800 dark:text-slate-200">
            {post.body}
          </p>
        )}

        {post.image && (
          <img
            src={post.image}
            alt={`Post by ${post.user.name}`}
            loading="lazy"
            className="mt-4 max-h-[500px] w-full rounded-lg object-cover"
          />
        )}

        <footer className="mt-4 flex items-center gap-5 border-t border-slate-100 pt-3 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          <button
            type="button"
            onClick={handleLike}
            disabled={!currentUserId || likePostMutation.isPending}
            aria-pressed={isLiked}
            className={`font-medium transition hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 ${
              isLiked
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {likePostMutation.isPending
              ? 'Updating...'
              : isLiked
                ? 'Unlike'
                : 'Like'}
          </button>

          <span>
            {post.likesCount} {post.likesCount === 1 ? 'Like' : 'Likes'}
          </span>

          <span>
            {post.commentsCount}{' '}
            {post.commentsCount === 1 ? 'Comment' : 'Comments'}
          </span>
        </footer>
      </article>

      {isOwner && (
        <>
          <EditPostDialog
            post={post}
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
            returnFocusRef={menuButtonRef}
          />

          <ConfirmDialog
            open={isDeleteOpen}
            title="Delete post?"
            description="This action cannot be undone. Are you sure you want to delete this post?"
            confirmLabel="Delete post"
            isPending={deletePostMutation.isPending}
            onConfirm={handleDelete}
            onOpenChange={setIsDeleteOpen}
            returnFocusRef={menuButtonRef}
          />
        </>
      )}
    </>
  )
}

export default PostCard
