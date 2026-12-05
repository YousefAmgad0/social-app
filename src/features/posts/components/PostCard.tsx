import type { Post } from '@/features/posts/types/post.types'

interface PostCardProps {
  post: Post
}

function formatPostDate(date: string): string {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown date'
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate)
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function PostCard({ post }: PostCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5">
      <header className="flex items-center gap-3">
        {post.user.photo ? (
          <img
            src={post.user.photo}
            alt={`${post.user.name}'s profile`}
            className="h-11 w-11 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div
            aria-label={`${post.user.name}'s initials`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
          >
            {getInitials(post.user.name)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold text-slate-900 dark:text-slate-100">
            {post.user.name}
          </h2>

          <p className="truncate text-sm text-slate-500 dark:text-slate-400">
            @{post.user.username}
          </p>

          <time
            dateTime={post.createdAt}
            className="text-xs text-slate-500 dark:text-slate-400"
          >
            {formatPostDate(post.createdAt)}
          </time>
        </div>
      </header>

      {post.body && (
        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-800 dark:text-slate-200">
          {post.body}
        </p>
      )}

      {post.image && (
        <img
          src={post.image}
          alt={`Post by ${post.user.name}`}
          loading="lazy"
          className="mt-4 max-h-[500px] w-full rounded-lg object-cover"
        />
      )}

      <footer className="mt-4 flex items-center gap-5 border-t border-slate-100 pt-3 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <span>
          {post.likesCount} {post.likesCount === 1 ? 'Like' : 'Likes'}
        </span>

        <span>
          {post.commentsCount}{' '}
          {post.commentsCount === 1 ? 'Comment' : 'Comments'}
        </span>
      </footer>
    </article>
  )
}

export default PostCard
