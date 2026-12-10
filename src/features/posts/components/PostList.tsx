
import PostCard from '@/features/posts/components/PostCard'
import type { Post } from '@/features/posts/types/post.types'

interface PostListProps {
  posts: Post[]
  currentUserId?: string
}

function PostList({ posts, currentUserId }: PostListProps) {
  return (
    <ul className="space-y-4" aria-label="Posts list">
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} currentUserId={currentUserId} />
        </li>
      ))}
    </ul>
  )
}

export default PostList
