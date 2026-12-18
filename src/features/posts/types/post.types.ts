export interface PostAuthor {
  _id: string
  name: string
  username: string
  photo: string
}

export interface PostTopComment {
  _id: string
  content: string
  commentCreator: PostAuthor
  post: string
  parentComment: null
  likes: string[]
  createdAt: string
}

export interface SharedPostPreview {
  _id: string
  id: string
  body?: string
  image?: string
  privacy: string
  user: PostAuthor
  sharedPost: SharedPostPreview | null
  likes: string[]
  createdAt: string
  commentsCount: number
  topComment: PostTopComment | null
  sharesCount: number
  likesCount: number
  isShare: boolean
  bookmarked?: boolean
}

export interface Post {
  _id: string
  id: string
  body?: string
  image?: string
  privacy: string
  user: PostAuthor
  sharedPost: SharedPostPreview | null
  likes: string[]
  createdAt: string
  commentsCount: number
  topComment: PostTopComment | null
  sharesCount: number
  likesCount: number
  isShare: boolean
  bookmarked: boolean
}

export interface PostsPagination {
  currentPage: number
  numberOfPages: number
  limit: number
  total: number
  nextPage?: number
  prevPage?: number
}

export interface GetPostsResponse {
  success: boolean
  message: string
  data: {
    posts: Post[]
  }
  meta: {
    feedMode?: 'page'
    pagination: PostsPagination
  }
}

export interface GetPostResponse {
  success: boolean
  message: string
  data: {
    post: Post
  }
}

export type PostsSource = 'all' | 'following'

export interface GetPostsParams {
  source?: PostsSource
  page?: number
  limit?: number
  hasImage?: boolean
}

export interface CreatePostInput {
  body?: string
  image?: File
}

export interface UpdatePostInput {
  body?: string
  image?: File
}

export interface CreatedPost {
  _id: string
  id: string
  body?: string
  image?: string
  privacy: string
  user: string
  sharedPost: null
  likes: string[]
  createdAt: string
  likesCount: number
  isShare: boolean
}

export interface CreatePostResponse {
  success: boolean
  message: string
  data: {
    post: CreatedPost
  }
}

export interface UpdatePostResponse {
  success: boolean
  message: string
  data: {
    post: CreatedPost
  }
}

export interface LikePostResultPost {
  _id: string
  id: string
  body?: string
  image?: string
  privacy: string
  user: PostAuthor
  sharedPost: SharedPostPreview | null
  likes: string[]
  createdAt: string
  likesCount: number
  isShare: boolean
}

export interface LikePostResponse {
  success: boolean
  message: string
  data: {
    liked: boolean
    likesCount: number
    post: LikePostResultPost
  }
}

export interface PostLikeUser extends PostAuthor {
  id: string
  followersCount: number
  followingCount: number
  bookmarksCount: number
}

export interface GetPostLikesResponse {
  success: boolean
  message: string
  data: {
    likes: PostLikeUser[]
  }
  meta: {
    pagination: PostsPagination
  }
}

export interface SharePostInput {
  body: string
}

export interface SharePostResponse {
  success: boolean
  message: string
  data: {
    post: Post
  }
}

export interface BookmarkPostResponse {
  success: boolean
  message: string
  data: {
    bookmarked: boolean
    bookmarksCount: number
  }
}

export interface GetBookmarksResponse {
  success: boolean
  message: string
  data: {
    bookmarks: Post[]
  }
  meta: {
    pagination: PostsPagination
  }
}

// Comments

export interface PostComment {
  _id: string
  content: string
  image?: string
  commentCreator: PostAuthor
  post: string
  parentComment: string | null
  likes: string[]
  createdAt: string
  repliesCount: number
}

export interface CreatedComment {
  _id: string
  id: string
  content: string
  image?: string
  commentCreator: PostAuthor
  post: string
  parentComment: null
  likes: string[]
  createdAt: string
  likesCount: number
  isReply: boolean
}

export interface GetPostCommentsResponse {
  success: boolean
  message: string
  data: {
    comments: PostComment[]
  }
  meta: {
    pagination: PostsPagination
  }
}

export interface CreateCommentInput {
  content: string
  image?: File
}

export interface CreateCommentResponse {
  success: boolean
  message: string
  data: {
    comment: CreatedComment
  }
}

export interface UpdateCommentInput {
  content: string
  image?: File
}

export interface UpdatedComment {
  _id: string
  id: string
  content: string
  image?: string
  commentCreator: PostAuthor
  post: string
  parentComment: string | null
  likes: string[]
  createdAt: string
  likesCount: number
  isReply: boolean
}

export interface UpdateCommentResponse {
  success: boolean
  message: string
  data: {
    comment: UpdatedComment
  }
}

export interface LikeCommentResponse {
  success: boolean
  message: string
  data: {
    liked: boolean
    likesCount: number
    comment: UpdatedComment
  }
}

// Replies

export interface Reply {
  _id: string
  id: string
  content: string
  image?: string
  commentCreator: PostAuthor
  post: string
  parentComment: string
  likes: string[]
  createdAt: string
  likesCount: number
  isReply: true
}

export interface GetCommentRepliesResponse {
  success: boolean
  message: string
  data: {
    replies: Reply[]
  }
  meta: {
    pagination: PostsPagination
  }
}

export interface CreateReplyInput {
  content: string
  image?: File
}

export interface CreateReplyResponse {
  success: boolean
  message: string
  data: {
    reply: Reply
  }
}
