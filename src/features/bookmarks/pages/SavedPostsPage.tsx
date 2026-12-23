import { useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import PostList from '@/features/posts/components/PostList'
import { useGetBookmarks } from '@/features/posts/hooks/useGetBookmarks'
import { authQueryKeys } from '@/features/auth/queryKeys'
import type { AuthUser } from '@/features/auth/types/auth.types'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'

function SavedPostsPage() {
  useDocumentTitle('Saved Posts')

  const queryClient = useQueryClient()

  const currentUser = queryClient.getQueryData<AuthUser>(
    authQueryKeys.session(),
  )

  const {
    data,
    isPending,
    isError,
    isRefetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetBookmarks(true)

  const posts = useMemo(
    () => data?.pages.flatMap((page) => page.data.bookmarks) ?? [],
    [data],
  )

  if (isPending) {
    return (
      <section aria-label="Loading saved posts" className="space-y-4">
        <h1 className="text-2xl font-bold">Saved Posts</h1>

        {Array.from({ length: 3 }).map((_, index) => (
          <PostCardSkeleton key={index} />
        ))}
      </section>
    )
  }

  if (isError && !data) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Saved Posts</h1>

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
        >
          <p className="font-medium text-red-700 dark:text-red-300">
            Something went wrong while loading saved posts.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Saved Posts</h1>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isRefetching}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {isRefetching ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">
            No saved posts yet
          </h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Posts you save will appear here.
          </p>
        </div>
      ) : (
        <PostList posts={posts} currentUserId={currentUser?._id} />
      )}

      {isFetchNextPageError && (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Failed to load more saved posts.
          </p>

          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-lg border border-indigo-600 px-6 py-2.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:bg-slate-700"
          >
            {isFetchingNextPage ? 'Retrying...' : 'Try again'}
          </button>
        </div>
      )}

      {hasNextPage && !isFetchNextPageError && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {isFetchingNextPage ? 'Loading...' : 'Load More'}
          </button>

          <p aria-live="polite" className="text-sm text-slate-500">
            {isFetchingNextPage ? 'Loading more posts...' : ''}
          </p>
        </div>
      )}
    </section>
  )
}

export default SavedPostsPage
