
import { describe, expect, it } from 'vitest'

import { profileQueryKeys } from '@/features/profiles/queryKeys'

describe('profileQueryKeys', () => {
  it('creates a unique query key for each user profile', () => {
    expect(profileQueryKeys.userProfile('user-1')).toEqual([
      'profiles',
      'user',
      'user-1',
    ])

    expect(profileQueryKeys.userProfile('user-2')).toEqual([
      'profiles',
      'user',
      'user-2',
    ])
  })

  it('creates a unique query key for each user posts list', () => {
    expect(profileQueryKeys.userPosts('user-1')).toEqual([
      'profiles',
      'posts',
      'user-1',
    ])

    expect(profileQueryKeys.userPosts('user-2')).toEqual([
      'profiles',
      'posts',
      'user-2',
    ])
  })
})
