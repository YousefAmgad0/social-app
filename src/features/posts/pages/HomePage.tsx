import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import PostList from '@/features/posts/components/PostList'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'

function HomePage() {
  const { data, isPending, isError, refetch } = useGetPosts()

  if (isPending) {
    return (
      <section aria-label="Loading posts" className="space-y-4">
        <h1 className="text-2xl font-bold">Home</h1>

        {Array.from({ length: 3 }).map((_, index) => (
          <PostCardSkeleton key={index} />
        ))}
      </section>
    )
  }

  if (isError) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Home</h1>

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

  const posts = data.data.posts

  if (posts.length === 0) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Home</h1>

        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          No posts yet.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Home</h1>

      <PostList posts={posts} />
    </section>
  )
}

export default HomePage
