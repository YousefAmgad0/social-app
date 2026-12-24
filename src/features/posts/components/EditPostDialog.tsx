import { useEffect, useId, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { RefObject } from 'react'

import { useUpdatePost } from '@/features/posts/hooks/useUpdatePost'
import type { Post, UpdatePostInput } from '@/features/posts/types/post.types'
import { IMAGE_ACCEPT, imageSchema } from '@/shared/schemas/imageSchema'
import { isNetworkError } from '@/shared/lib/networkError'

const editPostSchema = z.object({
  body: z.string().optional(),
  image: imageSchema.optional(),
})

type EditPostFormValues = z.infer<typeof editPostSchema>

interface EditPostDialogProps {
  post: Post
  open: boolean
  onOpenChange: (open: boolean) => void
  returnFocusRef: RefObject<HTMLButtonElement | null>
}

function EditPostDialog({
  post,
  open,
  onOpenChange,
  returnFocusRef,
}: EditPostDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef<string | null>(null)

  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const titleId = useId()
  const bodyInputId = useId()
  const imageInputId = useId()

  const updatePostMutation = useUpdatePost()

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<EditPostFormValues>({
    resolver: zodResolver(editPostSchema),
    defaultValues: {
      body: post.body ?? '',
      image: undefined,
    },
  })

  const body = useWatch({ control, name: 'body' }) ?? ''
  const selectedImage = useWatch({ control, name: 'image' })
  const bodyChanged = body !== (post.body ?? '')
  const hasChanges = bodyChanged || Boolean(selectedImage)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    }

    if (!open && dialog.open) {
      dialog.close()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    setValue('image', file, {
      shouldValidate: true,
      shouldDirty: true,
    })

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }

    const previewUrl = URL.createObjectURL(file)

    previewUrlRef.current = previewUrl
    setImagePreview(previewUrl)
  }

  function handleClose() {
    reset({
      body: post.body ?? '',
      image: undefined,
    })

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }

    setImagePreview(null)

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }

    onOpenChange(false)
    returnFocusRef.current?.focus()
  }

  function onSubmit(values: EditPostFormValues) {
    const input: UpdatePostInput = {}

    if (values.body !== (post.body ?? '')) {
      input.body = values.body
    }

    if (values.image) {
      input.image = values.image
    }

    updatePostMutation.mutate(
      {
        postId: post._id,
        input,
      },
      {
        onSuccess: () => {
          toast.success('Post updated successfully')
          onOpenChange(false)
        },
        onError: (error) => {
          if (isNetworkError(error)) {
            return
          }

          toast.error('Failed to update post. Please try again.')
        },
      },
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onCancel={(event) => {
        if (updatePostMutation.isPending) {
          event.preventDefault()
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold">
            Edit post
          </h2>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={updatePostMutation.isPending}
            aria-label="Close edit dialog"
            className="flex size-8 items-center justify-center rounded-full text-xl text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-700"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div>
          <label htmlFor={bodyInputId} className="sr-only">
            Post content
          </label>

          <textarea
            id={bodyInputId}
            rows={4}
            placeholder="What's on your mind?"
            {...register('body')}
            aria-invalid={Boolean(errors.body)}
            aria-describedby={errors.body ? `${bodyInputId}-error` : undefined}
            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition placeholder:text-slate-400 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />

          {errors.body && (
            <p
              id={`${bodyInputId}-error`}
              role="alert"
              className="mt-1 text-sm text-red-600 dark:text-red-400"
            >
              {errors.body.message}
            </p>
          )}
        </div>

        {(imagePreview || post.image) && (
          <div>
            <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              {selectedImage ? 'New image preview' : 'Current image'}
            </p>

            <img
              src={imagePreview ?? post.image}
              alt="Post image preview"
              className="max-h-64 w-full rounded-lg object-contain"
            />
          </div>
        )}

        <div>
          <label
            htmlFor={imageInputId}
            className="block w-fit cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Choose new image
          </label>

          <input
            ref={imageInputRef}
            id={imageInputId}
            type="file"
            accept={IMAGE_ACCEPT}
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

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={updatePostMutation.isPending}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!hasChanges || updatePostMutation.isPending}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updatePostMutation.isPending ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default EditPostDialog
