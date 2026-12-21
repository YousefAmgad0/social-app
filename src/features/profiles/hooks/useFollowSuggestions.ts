import { useQuery } from '@tanstack/react-query'
import { profileQueryKeys } from '../queryKeys'
import { getFollowSuggestions } from '../services/profilesService'
const SUGGESTIONS_LIMIT = 10
export default function useFollowSuggestions() {
  return useQuery({
    queryKey: profileQueryKeys.suggestions(SUGGESTIONS_LIMIT),
    queryFn: () => getFollowSuggestions(SUGGESTIONS_LIMIT),
  })
}
