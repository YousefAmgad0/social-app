import type {
  MyProfileUser,
  UserProfileUser,
} from '@/features/profiles/types/profile.types'

import FollowButton from '@/features/profiles/components/FollowButton'

interface ProfileHeaderProps {
  user: Pick<
    MyProfileUser | UserProfileUser,
    | 'name'
    | 'username'
    | 'photo'
    | 'createdAt'
    | 'followersCount'
    | 'followingCount'
  >
  isFollowing?: boolean
  isFollowPending?: boolean
  onFollowToggle?: () => void
}

function ProfileHeader({
  user,
  isFollowing,
  isFollowPending = false,
  onFollowToggle,
}: ProfileHeaderProps) {
  const joinedDate = new Date(user.createdAt)

  return (
    <section aria-labelledby="profile-name">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <img
          src={user.photo || '/default-profile.png'}
          alt={`${user.name}'s profile`}
          className="size-24 rounded-full object-cover"
        />

        <div className="text-center sm:text-left">
          <h2 id="profile-name" className="text-2xl font-bold">
            {user.name}
          </h2>

          <p className="text-sm text-gray-500">@{user.username}</p>

          <div className="mt-3 flex justify-center gap-5 sm:justify-start">
            <p>
              <span className="font-semibold">{user.followersCount}</span>{' '}
              Followers
            </p>

            <p>
              <span className="font-semibold">{user.followingCount}</span>{' '}
              Following
            </p>
          </div>

          {onFollowToggle && isFollowing !== undefined && (
            <FollowButton
              userName={user.name}
              isFollowing={isFollowing}
              isPending={isFollowPending}
              onToggle={onFollowToggle}
            />
          )}

          <p className="mt-3 text-sm text-gray-500">
            Joined{' '}
            <time dateTime={user.createdAt}>
              {joinedDate.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </p>
        </div>
      </div>
    </section>
  )
}

export default ProfileHeader
