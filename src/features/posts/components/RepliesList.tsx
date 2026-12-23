import AddReplyForm from '@/features/posts/components/AddReplyForm'
import ReplyCard from '@/features/posts/components/ReplyCard'
import { useGetCommentReplies } from '@/features/posts/hooks/useGetCommentReplies'

interface RepliesListProps {
  postId: string
  commentId: string
}

function RepliesList({ postId, commentId }: RepliesListProps) {
  const {
    data,
    isPending,
    isLoadingError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useGetCommentReplies(postId, commentId, true)

  const replies = data?.pages.flatMap((page) => page.data.replies) ?? []

  return (
    <section
      aria-label="Replies"
      className="ml-6 mt-4 space-y-4 border-l-2 border-slate-200 pl-4 dark:border-slate-700"
    >
      {isPending && (
        <div aria-label="Loading replies" className="animate-pulse space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
            >
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700" />

                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-2.5 w-16 rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              </div>

              <div className="mt-3 h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      )}

      {isLoadingError && (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Failed to load replies. Please try again.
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

      {!isPending && !isLoadingError && replies.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 px-4 py-4 text-center text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
          No replies yet. Be the first to reply.
        </p>
      )}

      {replies.length > 0 && (
        <ul className="space-y-3">
          {replies.map((reply) => (
            <li key={reply._id}>
              <ReplyCard reply={reply} />
            </li>
          ))}
        </ul>
      )}

      {isFetchNextPageError && (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Failed to load more replies.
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
            {isFetchingNextPage ? 'Loading...' : 'Load more replies'}
          </button>
        </div>
      )}

      <AddReplyForm postId={postId} commentId={commentId} />
    </section>
  )
}

export default RepliesList
