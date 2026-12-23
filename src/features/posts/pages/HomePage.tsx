import { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'

import FeedTabs from '@/features/posts/components/FeedTabs'
import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import PostList from '@/features/posts/components/PostList'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'
import type { PostsSource } from '@/features/posts/types/post.types'
import CreatePostForm from '@/features/posts/components/CreatePostForm'
import { authQueryKeys } from '@/features/auth/queryKeys'
import type { AuthUser } from '@/features/auth/types/auth.types'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'

type PostSortOption = 'newest' | 'oldest' | 'most-liked' | 'most-commented'

const sortOptions: { value: PostSortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'most-liked', label: 'Most liked' },
  { value: 'most-commented', label: 'Most commented' },
]

function HomePage() {
  useDocumentTitle('Home')
  const [activeTab, setActiveTab] = useState<PostsSource>('all')
  const [hasImage, setHasImage] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()

  const queryClient = useQueryClient()

  const currentUser = queryClient.getQueryData<AuthUser>(
    authQueryKeys.session(),
  )

  const searchTerm = searchParams.get('search')?.trim() ?? ''
  const sortParam = searchParams.get('sort')

  const sortOption: PostSortOption = sortOptions.some(
    (option) => option.value === sortParam,
  )
    ? (sortParam as PostSortOption)
    : 'newest'

  const {
    data,
    isPending,
    isError,
    isRefetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetPosts({
    source: activeTab,
    ...(activeTab === 'following' && hasImage ? { hasImage: true } : {}),
  })

  const posts = useMemo(
    () => data?.pages.flatMap((page) => page.data.posts) ?? [],
    [data],
  )

  const filteredPosts = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase()

    const matchingPosts = posts.filter((post) => {
      const postBody = post.body?.toLowerCase() ?? ''
      const authorName = post.user.name.toLowerCase()

      return (
        postBody.includes(normalizedSearch) ||
        authorName.includes(normalizedSearch)
      )
    })

    return [...matchingPosts].sort((firstPost, secondPost) => {
      switch (sortOption) {
        case 'oldest':
          return (
            new Date(firstPost.createdAt).getTime() -
            new Date(secondPost.createdAt).getTime()
          )

        case 'most-liked':
          return secondPost.likesCount - firstPost.likesCount

        case 'most-commented':
          return secondPost.commentsCount - firstPost.commentsCount

        case 'newest':
        default:
          return (
            new Date(secondPost.createdAt).getTime() -
            new Date(firstPost.createdAt).getTime()
          )
      }
    })
  }, [posts, searchTerm, sortOption])

  function handleSortChange(value: PostSortOption) {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams)

        if (value === 'newest') {
          nextParams.delete('sort')
        } else {
          nextParams.set('sort', value)
        }

        return nextParams
      },
      { replace: true },
    )
  }

  function handleClearSearch() {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams)
        nextParams.delete('search')

        return nextParams
      },
      { replace: true },
    )
  }

  if (isPending) {
    return (
      <section aria-label="Loading posts" className="space-y-4">
        <h1 className="text-2xl font-bold">Home</h1>

        <FeedTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Accessibility: Keep the tab panel available while the feed is loading. */}
        <div
          id="feed-panel"
          role="tabpanel"
          aria-labelledby={
            activeTab === 'all' ? 'for-you-tab' : 'following-tab'
          }
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <PostCardSkeleton key={index} />
          ))}
        </div>
      </section>
    )
  }

  if (isError && !data) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Home</h1>

        <FeedTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Accessibility: Keep the tab panel relationship valid when feed loading fails. */}
        <div
          id="feed-panel"
          role="tabpanel"
          aria-labelledby={
            activeTab === 'all' ? 'for-you-tab' : 'following-tab'
          }
        >
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
          >
            <p className="font-medium text-red-700 dark:text-red-300">
              Something went wrong while loading posts.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Try again
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Home</h1>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isRefetching}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {isRefetching ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <FeedTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'following' && (
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={hasImage}
            onChange={(event) => setHasImage(event.target.checked)}
            className="size-4 accent-indigo-600"
          />
          Posts with images
        </label>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          Sort by
          <select
            value={sortOption}
            onChange={(event) =>
              handleSortChange(event.target.value as PostSortOption)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <CreatePostForm />

      {/* Accessibility: Associate the active feed tab with the displayed feed content. */}
      <div
        id="feed-panel"
        role="tabpanel"
        aria-labelledby={activeTab === 'all' ? 'for-you-tab' : 'following-tab'}
      >
        {searchTerm && hasNextPage && (
          <p className="mb-3 text-sm text-amber-700 dark:text-amber-300">
            Search only includes loaded posts. Load more posts to expand your
            search results.
          </p>
        )}

        {posts.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            {activeTab === 'following'
              ? "You're not following anyone yet."
              : 'No posts yet.'}
          </p>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
            <p className="text-slate-600 dark:text-slate-300">
              No results for "{searchTerm}".
            </p>

            <button
              type="button"
              onClick={handleClearSearch}
              className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <>
            {/* Accessibility: Announce the updated result count to screen readers. */}
            <p aria-live="polite" className="mb-3 text-sm text-slate-500">
              Showing {filteredPosts.length} posts
            </p>

            <PostList posts={filteredPosts} currentUserId={currentUser?._id} />
          </>
        )}
      </div>

      {hasNextPage && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {isFetchingNextPage ? 'Loading...' : 'Load More'}
          </button>

          {/* Accessibility: Announce the loading state of additional feed pages. */}
          <p aria-live="polite" className="text-sm text-slate-500">
            {isFetchingNextPage ? 'Loading more posts...' : ''}
          </p>
        </div>
      )}
    </section>
  )
}

export default HomePage
