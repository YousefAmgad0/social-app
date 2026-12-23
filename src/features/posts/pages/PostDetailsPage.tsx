import axios from 'axios'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { authQueryKeys } from '@/features/auth/queryKeys'
import CommentsList from '@/features/posts/components/CommentsList'
import CreateCommentForm from '@/features/posts/components/CreateCommentForm'
import PostCard from '@/features/posts/components/PostCard'
import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import { useGetPost } from '@/features/posts/hooks/useGetPost'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'

function PostDetailsPage() {
  useDocumentTitle('Post Details')

  const { postId } = useParams<{ postId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const currentUser = queryClient.getQueryData<{ _id: string }>(
    authQueryKeys.session(),
  )

  const {
    data: post,
    isPending,
    isError,
    error,
    refetch,
  } = useGetPost(postId ?? '')

  const isNotFound = axios.isAxiosError(error) && error.response?.status === 404

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Post Details
        </h1>

        <PostCardSkeleton />
      </div>
    )
  }

  if (isError && isNotFound) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Post not found
        </h1>

        <p className="text-slate-600 dark:text-slate-400">
          This post may have been deleted or is no longer available.
        </p>

        <Link
          to="/"
          className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  if (isError || !post) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Unable to load post
        </h1>

        <p role="alert" className="text-slate-600 dark:text-slate-400">
          Something went wrong while loading this post. Please try again.
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Try again
        </button>

        <Link
          to="/"
          className="ml-3 text-sm font-medium text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Post Details
        </h1>

        <Link
          to="/"
          className="text-sm font-medium text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400"
        >
          Back to Home
        </Link>
      </header>

      <PostCard
        post={post}
        currentUserId={currentUser?._id}
        onPostDeleted={() => navigate('/')}
      />

      {postId && (
        <>
          <CommentsList postId={postId} currentUserId={currentUser?._id} />
          <CreateCommentForm postId={postId} />
        </>
      )}
    </div>
  )
}

export default PostDetailsPage
