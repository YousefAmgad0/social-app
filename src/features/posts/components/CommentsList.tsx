import CommentCard from '@/features/posts/components/CommentCard'
import { useGetPostComments } from '@/features/posts/hooks/useGetPostComments'

interface CommentsListProps {
  postId: string
  currentUserId?: string
}

function CommentsList({ postId, currentUserId }: CommentsListProps) {
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useGetPostComments(postId)

  const comments = data?.pages.flatMap((page) => page.data.comments) ?? []

  return (
    <section aria-labelledby="comments-heading" className="space-y-4">
      <h2
        id="comments-heading"
        className="text-lg font-bold text-slate-900 dark:text-slate-100"
      >
        Comments
      </h2>

      {isPending && (
        <div aria-label="Loading comments" className="animate-pulse space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700" />

                <div className="flex-1 space-y-2">
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-2.5 w-20 rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              </div>

              <div className="mt-4 h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Failed to load comments. Please try again.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !isError && comments.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
          No comments yet. Be the first to comment.
        </p>
      )}

      {comments.length > 0 && (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li key={comment._id}>
              <CommentCard
                comment={comment}
                postId={postId}
                currentUserId={currentUserId}
              />
            </li>
          ))}
        </ul>
      )}

      {isFetchNextPageError && (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Failed to load more comments.
          </p>

          <button
            type="button"
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:bg-slate-700"
          >
            {isFetchingNextPage ? 'Retrying...' : 'Try again'}
          </button>
        </div>
      )}

      {hasNextPage && !isFetchNextPageError && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 dark:text-indigo-400 dark:hover:bg-slate-700"
          >
            {isFetchingNextPage ? 'Loading...' : 'Load more comments'}
          </button>
        </div>
      )}
    </section>
  )
}

export default CommentsList
