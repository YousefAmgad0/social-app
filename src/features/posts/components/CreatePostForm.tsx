import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'

import { useCreatePost } from '@/features/posts/hooks/useCreatePost'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const createPostSchema = z
  .object({
    body: z.string().optional(),
    image: z
      .instanceof(File)
      .refine(
        (file) => ALLOWED_FILE_TYPES.includes(file.type),
        'Please select a JPEG, PNG, or WebP image.',
      )
      .refine(
        (file) => file.size <= MAX_FILE_SIZE,
        'Image size must not exceed 5 MB.',
      )
      .optional(),
  })
  .refine((values) => Boolean(values.body?.trim() || values.image), {
    message: 'Write something or select an image to create a post.',
    path: ['body'],
  })

type CreatePostFormValues = z.infer<typeof createPostSchema>

function CreatePostForm() {
  const [fileInputKey, setFileInputKey] = useState(0)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const createPostMutation = useCreatePost()

  const {
    register,
    handleSubmit,
    setValue,
    reset,

    formState: { errors },
  } = useForm<CreatePostFormValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      body: '',
      image: undefined,
    },
  })



  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    setValue('image', file, {
      shouldValidate: true,
      shouldDirty: true,
    })

    setImagePreview(URL.createObjectURL(file))
  }

  function handleRemoveImage() {
    setValue('image', undefined, {
      shouldValidate: true,
      shouldDirty: true,
    })

    setImagePreview(null)
    setFileInputKey((currentKey) => currentKey + 1)
  }

  function onSubmit(values: CreatePostFormValues) {
    createPostMutation.mutate(values, {
      onSuccess: () => {
        toast.success('Post created successfully')
        reset()
        setImagePreview(null)
        setFileInputKey((currentKey) => currentKey + 1)
      },
      onError: () => {
        toast.error('Failed to create post. Please try again.')
      },
    })
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800"
    >
      <h2 className="text-lg font-semibold">Create a post</h2>

      <div>
        <label htmlFor="post-body" className="sr-only">
          Post content
        </label>

        <textarea
          id="post-body"
          rows={3}
          placeholder="What's on your mind?"
          {...register('body')}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? 'post-body-error' : undefined}
          className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition placeholder:text-slate-400 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
        />

        {errors.body && (
          <p
            id="post-body-error"
            role="alert"
            className="mt-1 text-sm text-red-600 dark:text-red-400"
          >
            {errors.body.message}
          </p>
        )}
      </div>

      {imagePreview && (
        <div className="relative w-fit">
          <img
            src={imagePreview}
            alt="Selected post preview"
            className="max-h-72 max-w-full rounded-lg object-contain"
          />

          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute right-2 top-2 rounded-full bg-black/70 px-3 py-1 text-sm text-white transition hover:bg-black"
          >
            Remove image
          </button>
        </div>
      )}

      <div>
        <label
          htmlFor="post-image"
          className="block w-fit cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Choose image
        </label>

        <input
          key={fileInputKey}
          id="post-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          className="sr-only"
        />

        {errors.image && (
          <p
            role="alert"
            className="mt-1 text-sm text-red-600 dark:text-red-400"
          >
            {errors.image.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={createPostMutation.isPending}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        {createPostMutation.isPending ? 'Publishing...' : 'Publish Post'}
      </button>
    </form>
  )
}

export default CreatePostForm
