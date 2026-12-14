import { beforeEach, describe, expect, it, vi } from 'vitest'

import axiosInstance from '@/shared/lib/axios'
import {
  createPost,
  getPost,
  getPostLikes,
  sharePost,
} from '@/features/posts/services/postsService'
import type { CreatePostResponse } from '@/features/posts/types/post.types'

vi.mock('@/shared/lib/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

const mockedGet = vi.mocked(axiosInstance.get)
const mockedPost = vi.mocked(axiosInstance.post)

describe('getPost', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches a single post by its ID', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        post: {
          _id: 'post-1',
          id: 'post-1',
        },
      },
    }

    mockedGet.mockResolvedValue({ data: response } as never)

    const result = await getPost('post-1')

    expect(mockedGet).toHaveBeenCalledTimes(1)
    expect(mockedGet).toHaveBeenCalledWith('/posts/post-1')
    expect(result).toEqual(response)
  })
})

describe('createPost', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sends body and image using FormData', async () => {
    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    const response = {
      success: true,
      message: 'post created successfully',
      data: {
        post: {
          _id: 'post-1',
          id: 'post-1',
          body: 'My post',
          image: 'https://example.com/photo.png',
          privacy: 'public',
          user: 'user-1',
          sharedPost: null,
          likes: [],
          createdAt: '2026-12-08T12:00:00.000Z',
          likesCount: 0,
          isShare: false,
        },
      },
    } satisfies CreatePostResponse

    mockedPost.mockResolvedValue({ data: response } as never)

    const result = await createPost({
      body: '  My post  ',
      image,
    })

    expect(mockedPost).toHaveBeenCalledTimes(1)
    expect(mockedPost).toHaveBeenCalledWith('/posts', expect.any(FormData))

    const formData = mockedPost.mock.calls[0][1] as FormData

    expect(formData.get('body')).toBe('My post')
    expect(formData.get('image')).toBe(image)
    expect(result).toEqual(response)
  })

  it('sends an image-only post without a body field', async () => {
    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    mockedPost.mockResolvedValue({
      data: {
        success: true,
        message: 'post created successfully',
        data: {
          post: {
            _id: 'post-2',
            id: 'post-2',
            image: 'https://example.com/photo.png',
            privacy: 'public',
            user: 'user-1',
            sharedPost: null,
            likes: [],
            createdAt: '2026-12-08T12:00:00.000Z',
            likesCount: 0,
            isShare: false,
          },
        },
      } satisfies CreatePostResponse,
    } as never)

    await createPost({ image })

    const formData = mockedPost.mock.calls[0][1] as FormData

    expect(formData.get('body')).toBeNull()
    expect(formData.get('image')).toBe(image)
  })
})

describe('getPostLikes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches post likes with pagination parameters', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        likes: [],
      },
      meta: {
        pagination: {
          currentPage: 2,
          limit: 20,
          total: 25,
          numberOfPages: 2,
        },
      },
    }

    mockedGet.mockResolvedValue({ data: response } as never)

    const result = await getPostLikes('post-1', 2, 20)

    expect(mockedGet).toHaveBeenCalledTimes(1)
    expect(mockedGet).toHaveBeenCalledWith('/posts/post-1/likes', {
      params: {
        page: 2,
        limit: 20,
      },
    })
    expect(result).toEqual(response)
  })
})
describe('sharePost', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sends a share request with the post ID and body', async () => {
    const response = {
      success: true,
      message: 'Post shared successfully',
      data: {
        post: {
          _id: 'shared-post-1',
          id: 'shared-post-1',
        },
      },
    }

    mockedPost.mockResolvedValue({ data: response } as never)

    const result = await sharePost('post-1', {
      body: 'Sharing this great post',
    })

    expect(mockedPost).toHaveBeenCalledTimes(1)
    expect(mockedPost).toHaveBeenCalledWith('/posts/post-1/share', {
      body: 'Sharing this great post',
    })
    expect(result).toEqual(response)
  })
})
