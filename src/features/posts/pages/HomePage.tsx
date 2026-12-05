import { useState } from 'react'

import FeedTabs from '@/features/posts/components/FeedTabs'
import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import PostList from '@/features/posts/components/PostList'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'
import type { PostsSource } from '@/features/posts/types/post.types'

function HomePage() {
  const [activeTab, setActiveTab] = useState<PostsSource>('all')
  const [hasImage, setHasImage] = useState(false)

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

  if (isPending) {
    return (
      <section aria-label="Loading posts" className="space-y-4">
        <h1 className="text-2xl font-bold">Home</h1>

        <FeedTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {Array.from({ length: 3 }).map((_, index) => (
          <PostCardSkeleton key={index} />
        ))}
      </section>
    )
  }

  if (isError && !data) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Home</h1>

        <FeedTabs activeTab={activeTab} onTabChange={setActiveTab} />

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
      </section>
    )
  }

  const posts = data.pages.flatMap((page) => page.data.posts)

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

      <div
        id="feed-panel"
        role="tabpanel"
        aria-labelledby={activeTab === 'all' ? 'for-you-tab' : 'following-tab'}
        aria-live="polite"
      >
        {posts.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            {activeTab === 'following'
              ? "You're not following anyone yet."
              : 'No posts yet.'}
          </p>
        ) : (
          <PostList posts={posts} />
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

          <p aria-live="polite" className="text-sm text-slate-500">
            {isFetchingNextPage ? 'Loading more posts...' : ''}
          </p>
        </div>
      )}
    </section>
  )
}

export default HomePage
