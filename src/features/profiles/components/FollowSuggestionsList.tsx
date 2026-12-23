import { Link } from 'react-router-dom'

import FollowButton from '@/features/profiles/components/FollowButton'
import type { FollowSuggestion } from '@/features/profiles/types/profile.types'

interface FollowSuggestionsListProps {
  suggestions: FollowSuggestion[]
  isPending: boolean
  onFollow: (userId: string) => void
}

function FollowSuggestionsList({
  suggestions,
  isPending,
  onFollow,
}: FollowSuggestionsListProps) {
  if (suggestions.length === 0) {
    return (
      <section aria-labelledby="suggestions-heading" className="space-y-4">
        <h2 id="suggestions-heading" className="text-xl font-semibold">
          Suggested People
        </h2>

        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          No suggestions available right now.
        </p>
      </section>
    )
  }

  return (
    <section aria-labelledby="suggestions-heading" className="space-y-4">
      <h2 id="suggestions-heading" className="text-xl font-semibold">
        Suggested People
      </h2>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {suggestions.map((suggestion) => (
          <li
            key={suggestion._id}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-center gap-3">
              <Link
                to={`/users/${suggestion._id}`}
                aria-label={`View ${suggestion.name}'s profile`}
                className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <img
                  src={suggestion.photo || '/default-profile.png'}
                  alt={`${suggestion.name}'s profile`}
                  className="size-14 rounded-full object-cover"
                />
              </Link>

              <div className="min-w-0">
                <Link
                  to={`/users/${suggestion._id}`}
                  className="font-semibold hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  {suggestion.name}
                </Link>

                <p className="truncate text-sm text-slate-500">
                  @{suggestion.username}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {suggestion.mutualFollowersCount} mutual followers
                </p>
              </div>
            </div>

            <FollowButton
              userName={suggestion.name}
              isFollowing={false}
              isPending={isPending}
              onToggle={() => onFollow(suggestion._id)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FollowSuggestionsList
