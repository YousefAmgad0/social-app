
import PostCard from '@/features/posts/components/PostCard'
import type { Post } from '@/features/posts/types/post.types'

interface PostListProps {
  posts: Post[]
}

function PostList({ posts }: PostListProps) {
  return (
    <div className="space-y-4" aria-label="Posts list">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}

export default PostList
