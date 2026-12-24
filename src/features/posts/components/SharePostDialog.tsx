import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, RefObject } from 'react'
import { AxiosError } from 'axios'

import { useSharePost } from '@/features/posts/hooks/useSharePost'
import { isNetworkError } from '@/shared/lib/networkError'

export type SharePostResult = 'success' | 'already-shared' | 'error'

interface SharePostDialogProps {
  postId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onShareResult: (result: SharePostResult) => void
  returnFocusRef: RefObject<HTMLButtonElement | null>
}

function SharePostDialog({
  postId,
  open,
  onOpenChange,
  onShareResult,
  returnFocusRef,
}: SharePostDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const shareResultRef = useRef<SharePostResult | null>(null)

  const titleId = useId()
  const bodyInputId = useId()

  const [body, setBody] = useState('')

  const sharePostMutation = useSharePost()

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

  function handleClose() {
    onOpenChange(false)
    returnFocusRef.current?.focus()

    const result = shareResultRef.current

    if (result) {
      shareResultRef.current = null
      onShareResult(result)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedBody = body.trim()

    if (!trimmedBody || sharePostMutation.isPending) return

    sharePostMutation.mutate(
      {
        postId,
        input: {
          body: trimmedBody,
        },
      },
      {
        onSuccess: () => {
          setBody('')
          shareResultRef.current = 'success'
          dialogRef.current?.close()
        },
        onError: (error) => {
          if (isNetworkError(error)) {
            shareResultRef.current = null
            return
          }

          const isAlreadyShared =
            error instanceof AxiosError && error.response?.status === 409

          shareResultRef.current = isAlreadyShared ? 'already-shared' : 'error'

          dialogRef.current?.close()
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
        if (sharePostMutation.isPending) {
          event.preventDefault()
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
    >
      <form onSubmit={handleSubmit} className="space-y-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold">
            Share post
          </h2>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={sharePostMutation.isPending}
            aria-label="Close share dialog"
            className="flex size-8 items-center justify-center rounded-full text-xl text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-700"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div>
          <label
            htmlFor={bodyInputId}
            className="mb-2 block text-sm font-medium"
          >
            Add a message
          </label>

          <textarea
            id={bodyInputId}
            rows={4}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Write something about this post..."
            required
            disabled={sharePostMutation.isPending}
            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition placeholder:text-slate-400 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={sharePostMutation.isPending}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!body.trim() || sharePostMutation.isPending}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sharePostMutation.isPending ? 'Sharing...' : 'Share'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default SharePostDialog
