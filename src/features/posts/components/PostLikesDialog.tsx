import { useEffect, useId, useRef } from 'react'
import type { RefObject } from 'react'
import { Link } from 'react-router-dom'

import { useGetPostLikes } from '@/features/posts/hooks/useGetPostLikes'

interface PostLikesDialogProps {
  postId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  returnFocusRef: RefObject<HTMLButtonElement | null>
}

function PostLikesDialog({
  postId,
  open,
  onOpenChange,
  returnFocusRef,
}: PostLikesDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetPostLikes(postId, open)

  const users = data?.pages.flatMap((page) => page.data.likes) ?? []

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    }

    if (!open && dialog.open) {
      dialog.close()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [open])

  function handleClose() {
    onOpenChange(false)
    returnFocusRef.current?.focus()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      className="m-auto max-h-[80vh] w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
    >
      <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
        <h2 id={titleId} className="text-lg font-semibold">
          People who liked this post
        </h2>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close likes dialog"
          className="rounded-lg px-3 py-1 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
        >
          Close
        </button>
      </div>

      <div className="max-h-[60vh] space-y-3 overflow-y-auto p-4">
        {isPending && (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading likes...
          </p>
        )}

        {isError && !data && (
          <div className="space-y-3 py-6 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              Failed to load likes. Please try again.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Retry
            </button>
          </div>
        )}

        {!isPending && !isError && users.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No likes yet.
          </p>
        )}

        {users.length > 0 && (
          <ul aria-label="People who liked this post" className="space-y-3">
            {users.map((user) => (
              <li key={user._id} className="flex items-center gap-3">
                <Link
                  to={`/users/${user._id}`}
                  aria-label={`View ${user.name}'s profile`}
                  className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <img
                    src={user.photo}
                    alt={`${user.name}'s profile`}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                </Link>

                <div className="min-w-0">
                  <Link
                    to={`/users/${user._id}`}
                    className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-100"
                  >
                    {user.name}
                  </Link>

                  <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                    @{user.username}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {isFetchNextPageError && (
          <p className="text-center text-sm text-red-600 dark:text-red-400">
            Failed to load more likes.
          </p>
        )}

        {hasNextPage && (
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-indigo-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-indigo-400 dark:hover:bg-slate-700"
          >
            {isFetchingNextPage
              ? 'Loading...'
              : isFetchNextPageError
                ? 'Retry loading more'
                : 'Load more'}
          </button>
        )}
      </div>
    </dialog>
  )
}

export default PostLikesDialog
