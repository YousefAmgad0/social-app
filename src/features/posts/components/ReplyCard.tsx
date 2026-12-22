import { Link } from 'react-router-dom'

import ImageLightbox from '@/features/posts/components/ImageLightbox'
import type { Reply } from '@/features/posts/types/post.types'
interface ReplyCardProps {
  reply: Reply
}

function formatReplyDate(date: string): string {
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

function ReplyCard({ reply }: ReplyCardProps) {
  const author = reply.commentCreator

  return (
    <article className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
      <header className="flex items-center gap-3">
        <Link
          to={`/users/${author._id}`}
          aria-label={`View ${author.name}'s profile`}
          className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {author.photo ? (
            <img
              src={author.photo}
              alt={`${author.name}'s profile`}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
            >
              {getInitials(author.name)}
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            to={`/users/${author._id}`}
            className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-100"
          >
            {author.name}
          </Link>

          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            @{author.username}
          </p>

          <time
            dateTime={reply.createdAt}
            className="text-xs text-slate-500 dark:text-slate-400"
          >
            {formatReplyDate(reply.createdAt)}
          </time>
        </div>
      </header>

      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800 dark:text-slate-200">
        {reply.content}
      </p>

      {reply.image && (
        <ImageLightbox
          src={reply.image}
          alt={`Image attached by ${author.name}`}
          className="mt-3 max-h-[300px]"
        />
      )}
    </article>
  )
}

export default ReplyCard
