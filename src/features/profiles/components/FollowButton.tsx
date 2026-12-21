interface FollowButtonProps {
  userName: string
  isFollowing: boolean
  isPending?: boolean
  onToggle: () => void
}

function FollowButton({
  userName,
  isFollowing,
  isPending = false,
  onToggle,
}: FollowButtonProps) {
  return (
    <button
      type="button"
      aria-label={`${isFollowing ? 'Unfollow' : 'Follow'} ${userName}`}
      aria-pressed={isFollowing}
      disabled={isPending}
      onClick={onToggle}
      className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      {isPending ? 'Please wait...' : isFollowing ? 'Following' : 'Follow'}
    </button>
  )
}

export default FollowButton
