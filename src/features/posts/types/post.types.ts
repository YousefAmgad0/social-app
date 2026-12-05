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

export interface Post {
  _id: string
  id: string
  body?: string
  image?: string
  privacy: string
  user: PostAuthor
  sharedPost: unknown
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
  nextPage: number | null
  total: number
}

export interface GetPostsResponse {
  success: boolean
  message: string
  data: {
    posts: Post[]
  }
  meta: {
    pagination: PostsPagination
  }
}
