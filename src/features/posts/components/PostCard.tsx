import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import ConfirmDialog from '@/features/posts/components/ConfirmDialog'
import EditPostDialog from '@/features/posts/components/EditPostDialog'
import ImageLightbox from '@/features/posts/components/ImageLightbox'
import PostActionsMenu from '@/features/posts/components/PostActionsMenu'
import PostLikesDialog from '@/features/posts/components/PostLikesDialog'
import SharePostDialog, {
  type SharePostResult,
} from '@/features/posts/components/SharePostDialog'
import { useBookmarkPost } from '@/features/posts/hooks/useBookmarkPost'
import { useDeletePost } from '@/features/posts/hooks/useDeletePost'
import { useLikePost } from '@/features/posts/hooks/useLikePost'
import type { Post } from '@/features/posts/types/post.types'
import { copyToClipboard } from '@/shared/lib/copyToClipboard'
import { isNetworkError } from '@/shared/lib/networkError'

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
  const [isLikesOpen, setIsLikesOpen] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)

  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const likesButtonRef = useRef<HTMLButtonElement>(null)
  const shareButtonRef = useRef<HTMLButtonElement>(null)

  const deletePostMutation = useDeletePost()
  const likePostMutation = useLikePost()
  const bookmarkPostMutation = useBookmarkPost()

  const isOwner = Boolean(currentUserId && post.user._id === currentUserId)

  const isLiked = Boolean(currentUserId && post.likes.includes(currentUserId))

  function handleLike() {
    likePostMutation.mutate(post._id, {
      onError: (error) => {
        if (isNetworkError(error)) {
          return
        }

        toast.error('Failed to update like. Please try again.')
      },
    })
  }

  function handleBookmark() {
    bookmarkPostMutation.mutate(post._id, {
      onError: (error) => {
        if (isNetworkError(error)) {
          return
        }

        toast.error('Failed to update bookmark. Please try again.')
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
      onError: (error) => {
        if (isNetworkError(error)) {
          return
        }

        toast.error('Failed to delete post. Please try again.')
      },
    })
  }

  async function handleCopyLink() {
    const postUrl = `${window.location.origin}/posts/${post.id}`
    const copied = await copyToClipboard(postUrl)

    if (copied) {
      toast.success('Link copied')
    } else {
      toast.error('Failed to copy link')
    }
  }

  function handleShareResult(result: SharePostResult) {
    switch (result) {
      case 'success':
        toast.success('Post shared successfully')
        break

      case 'already-shared':
        toast.error('You have already shared this post')
        break

      case 'error':
        toast.error('Failed to share post. Please try again.')
        break
    }
  }

  return (
    <>
      <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5">
        <header className="flex items-center gap-3">
          <Link
            to={`/users/${post.user._id}`}
            aria-label={`View ${post.user.name}'s profile`}
            className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {post.user.photo ? (
              <img
                src={post.user.photo}
                alt={`${post.user.name}'s profile`}
                className="h-11 w-11 rounded-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
              >
                {getInitials(post.user.name)}
              </div>
            )}
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              to={`/users/${post.user._id}`}
              className="block truncate font-semibold text-slate-900 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-100"
            >
              {post.user.name}
            </Link>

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

        {post.sharedPost && (
          <section
            aria-label="Original shared post"
            className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-600"
          >
            <div className="flex items-center gap-3 p-3">
              <Link
                to={`/users/${post.sharedPost.user._id}`}
                aria-label={`View ${post.sharedPost.user.name}'s profile`}
                className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                {post.sharedPost.user.photo ? (
                  <img
                    src={post.sharedPost.user.photo}
                    alt={`${post.sharedPost.user.name}'s profile`}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
                  >
                    {getInitials(post.sharedPost.user.name)}
                  </div>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/users/${post.sharedPost.user._id}`}
                  className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-100"
                >
                  {post.sharedPost.user.name}
                </Link>

                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  @{post.sharedPost.user.username}
                </p>
              </div>
            </div>

            {post.sharedPost.body && (
              <p className="whitespace-pre-wrap break-words px-3 pb-3 text-sm leading-7 text-slate-800 dark:text-slate-200">
                {post.sharedPost.body}
              </p>
            )}

            {post.sharedPost.image && (
              <ImageLightbox
                src={post.sharedPost.image}
                alt={`Original post by ${post.sharedPost.user.name}`}
                className="mt-0 max-h-[400px]"
              />
            )}

            <Link
              to={`/posts/${post.sharedPost.id}`}
              className="block border-t border-slate-200 px-3 py-2 text-xs font-medium text-indigo-600 hover:underline dark:border-slate-600 dark:text-indigo-400"
            >
              View original post
            </Link>
          </section>
        )}

        {post.image && (
          <ImageLightbox
            src={post.image}
            alt={`Post by ${post.user.name}`}
            className="mt-4 max-h-[500px]"
          />
        )}

        <footer className="mt-4 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-3 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          <button
            type="button"
            onClick={handleLike}
            disabled={!currentUserId || likePostMutation.isPending}
            aria-pressed={isLiked}
            className={`font-medium transition hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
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

          <button
            ref={likesButtonRef}
            type="button"
            aria-haspopup="dialog"
            aria-label={`View ${post.likesCount} likes`}
            onClick={() => setIsLikesOpen(true)}
            className="transition hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {post.likesCount} {post.likesCount === 1 ? 'Like' : 'Likes'}
          </button>

          <span>
            {post.commentsCount}{' '}
            {post.commentsCount === 1 ? 'Comment' : 'Comments'}
          </span>

          <button
            ref={shareButtonRef}
            type="button"
            aria-label={`Share post by ${post.user.name}`}
            aria-haspopup="dialog"
            onClick={() => setIsShareOpen(true)}
            className="font-medium transition hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Share Post
          </button>

          <button
            type="button"
            aria-label={`Copy link to post by ${post.user.name}`}
            onClick={handleCopyLink}
            className="font-medium transition hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Copy Link
          </button>

          <button
            type="button"
            onClick={handleBookmark}
            disabled={bookmarkPostMutation.isPending}
            aria-pressed={post.bookmarked}
            className={`font-medium transition hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 ${
              post.bookmarked
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {bookmarkPostMutation.isPending
              ? 'Updating...'
              : post.bookmarked
                ? 'Saved'
                : 'Save'}
          </button>
        </footer>
      </article>

      <PostLikesDialog
        postId={post._id}
        open={isLikesOpen}
        onOpenChange={setIsLikesOpen}
        returnFocusRef={likesButtonRef}
      />

      <SharePostDialog
        postId={post._id}
        open={isShareOpen}
        onOpenChange={setIsShareOpen}
        onShareResult={handleShareResult}
        returnFocusRef={shareButtonRef}
      />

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
