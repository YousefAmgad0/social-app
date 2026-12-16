import type { PostComment } from '@/features/posts/types/post.types'

interface CommentCardProps {
  comment: PostComment
}

function formatCommentDate(date: string): string {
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

function CommentCard({ comment }: CommentCardProps) {
  const author = comment.commentCreator

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
      <header className="flex items-center gap-3">
        {author.photo ? (
          <img
            src={author.photo}
            alt={`${author.name}'s profile`}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div
            aria-label={`${author.name}'s initials`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
          >
            {getInitials(author.name)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {author.name}
          </h3>

          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            @{author.username}
          </p>

          <time
            dateTime={comment.createdAt}
            className="text-xs text-slate-500 dark:text-slate-400"
          >
            {formatCommentDate(comment.createdAt)}
          </time>
        </div>
      </header>

      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800 dark:text-slate-200">
        {comment.content}
      </p>

      {comment.image && (
        <img
          src={comment.image}
          alt={`Image attached by ${author.name}`}
          loading="lazy"
          className="mt-3 max-h-[350px] w-full rounded-lg object-cover"
        />
      )}
    </article>
  )
}

export default CommentCard
