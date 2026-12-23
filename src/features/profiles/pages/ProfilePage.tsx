import { Link } from 'react-router-dom'

import ProfileHeader from '@/features/profiles/components/ProfileHeader'
import ProfileHeaderSkeleton from '@/features/profiles/components/ProfileHeaderSkeleton'
import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import PostList from '@/features/posts/components/PostList'
import { useMyProfile } from '@/features/profiles/hooks/useMyProfile'
import { useUserPosts } from '@/features/profiles/hooks/useUserPosts'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'

function ProfilePage() {
    useDocumentTitle('My Profile')

  const {
    data: profileData,
    isPending: isProfilePending,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useMyProfile()

  const user = profileData?.data.user
  const userId = user?.id ?? ''

  const {
    data: postsData,
    isPending: isPostsPending,
    isError: isPostsError,
    isRefetching: isPostsRefetching,
    refetch: refetchPosts,
  } = useUserPosts(userId)

  if (isProfilePending) {
    return (
      <section aria-label="Loading my profile" className="space-y-6">
        <h1 className="text-2xl font-bold">My Profile</h1>

        <ProfileHeaderSkeleton />

        <div className="space-y-4">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      </section>
    )
  }

  if (isProfileError || !user) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">My Profile</h1>

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
        >
          <p className="font-medium text-red-700 dark:text-red-300">
            Something went wrong while loading your profile.
          </p>

          <button
            type="button"
            onClick={() => refetchProfile()}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </div>
      </section>
    )
  }

  const posts = postsData?.data.posts ?? []

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">My Profile</h1>

        <div className="flex items-center gap-3">
          <Link
            to="/settings"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Settings
          </Link>

          <button
            type="button"
            onClick={() => refetchPosts()}
            disabled={isPostsRefetching}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {isPostsRefetching ? 'Refreshing...' : 'Refresh posts'}
          </button>
        </div>
      </div>

      <ProfileHeader user={user} />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">My Posts</h2>

        {isPostsPending ? (
          <div aria-label="Loading posts" className="space-y-4">
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : isPostsError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
          >
            <p className="font-medium text-red-700 dark:text-red-300">
              Something went wrong while loading your posts.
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
            You haven't created any posts yet.
          </p>
        ) : (
          <PostList posts={posts} currentUserId={user._id} />
        )}
      </div>
    </section>
  )
}

export default ProfilePage
