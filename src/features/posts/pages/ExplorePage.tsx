import { useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import type { AuthUser } from '@/features/auth/types/auth.types'
import { authQueryKeys } from '@/features/auth/queryKeys'

import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import PostList from '@/features/posts/components/PostList'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'

import FollowSuggestionsList from '@/features/profiles/components/FollowSuggestionsList'
import useFollowSuggestions from '@/features/profiles/hooks/useFollowSuggestions'
import { useFollowUser } from '@/features/profiles/hooks/useFollowUser'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'

function ExplorePage() {
  useDocumentTitle('Explore')

  const queryClient = useQueryClient()

  const currentUser = queryClient.getQueryData<AuthUser>(
    authQueryKeys.session(),
  )

  const {
    data: suggestionsData,
    isPending: isSuggestionsPending,
    isError: isSuggestionsError,
    refetch: refetchSuggestions,
  } = useFollowSuggestions()

  const followMutation = useFollowUser()

  const {
    data: postsData,
    isPending: isPostsPending,
    isError: isPostsError,
    refetch: refetchPosts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetPosts({ source: 'all' })

  const suggestions = suggestionsData?.data.suggestions ?? []

  const posts = useMemo(
    () => postsData?.pages.flatMap((page) => page.data.posts) ?? [],
    [postsData],
  )

  return (
    <section className="space-y-8">
      <h1 className="text-2xl font-bold">Explore</h1>

      <section aria-labelledby="suggestions-section">
        {isSuggestionsPending ? (
          <div className="space-y-4">
            <h2 id="suggestions-section" className="text-xl font-semibold">
              Suggested People
            </h2>

            <p role="status" className="text-sm text-slate-500">
              Loading suggestions...
            </p>
          </div>
        ) : isSuggestionsError && !suggestionsData ? (
          <div className="space-y-4">
            <h2 id="suggestions-section" className="text-xl font-semibold">
              Suggested People
            </h2>

            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
            >
              <p className="font-medium text-red-700 dark:text-red-300">
                Something went wrong while loading suggestions.
              </p>

              <button
                type="button"
                onClick={() => refetchSuggestions()}
                className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Try again
              </button>
            </div>
          </div>
        ) : (
          <>
            <FollowSuggestionsList
              suggestions={suggestions}
              isPending={followMutation.isPending}
              onFollow={(userId) => {
                if (!followMutation.isPending) {
                  followMutation.mutate(userId)
                }
              }}
            />

            {isSuggestionsError && suggestionsData && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30"
              >
                <p className="text-sm font-medium text-red-700 dark:text-red-300">
                  Unable to refresh suggestions. Showing previously loaded
                  suggestions.
                </p>

                <button
                  type="button"
                  onClick={() => refetchSuggestions()}
                  className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Retry
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="explore-posts-heading" className="space-y-4">
        <h2 id="explore-posts-heading" className="text-xl font-semibold">
          Explore Posts
        </h2>

        {isPostsPending ? (
          <div aria-label="Loading posts" className="space-y-4">
            <PostCardSkeleton />
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : isPostsError && !postsData ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
          >
            <p className="font-medium text-red-700 dark:text-red-300">
              Something went wrong while loading posts.
            </p>

            <button
              type="button"
              onClick={() => refetchPosts()}
              className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            No posts available right now.
          </p>
        ) : (
          <>
            <PostList posts={posts} currentUserId={currentUser?._id} />

            {isFetchNextPageError && (
              <div className="flex flex-col items-center gap-2">
                <p
                  role="alert"
                  className="text-sm text-red-600 dark:text-red-400"
                >
                  Failed to load more posts.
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
                  className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  {isFetchingNextPage ? 'Loading...' : 'Load More'}
                </button>

                <p aria-live="polite" className="text-sm text-slate-500">
                  {isFetchingNextPage ? 'Loading more posts...' : ''}
                </p>
              </div>
            )}
          </>
        )}
      </section>
    </section>
  )
}

export default ExplorePage
