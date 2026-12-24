import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { useRestoreSession } from '@/features/auth/hooks/useRestoreSession'
import { useUploadProfilePhoto } from '@/features/auth/hooks/useUploadProfilePhoto'
import { IMAGE_ACCEPT, imageSchema } from '@/shared/schemas/imageSchema'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'
import { isNetworkError } from '@/shared/lib/networkError'

function SettingsPage() {
  useDocumentTitle('Settings')

  const { user } = useRestoreSession()

  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)

  const uploadMutation = useUploadProfilePhoto()

  const photoPreview = useMemo(() => {
    if (!selectedPhoto) return null

    return URL.createObjectURL(selectedPhoto)
  }, [selectedPhoto])

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview)
      }
    }
  }, [photoPreview])

  return (
    <section className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Settings</h1>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-semibold">Profile Photo</h2>

        <div className="flex items-center gap-4">
          <img
            src={photoPreview || user?.photo}
            alt="Profile"
            className="h-20 w-20 rounded-full object-cover"
          />

          <div>
            <p className="font-medium">{user?.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              @{user?.username}
            </p>
          </div>
        </div>

        {/* Accessibility: Give the profile photo file input an accessible name. */}
        <label htmlFor="profile-photo-input" className="sr-only">
          Choose a profile photo
        </label>

        <input
          key={fileInputKey}
          id="profile-photo-input"
          type="file"
          accept={IMAGE_ACCEPT}
          disabled={uploadMutation.isPending}
          onChange={(event) => {
            const file = event.target.files?.[0]

            if (!file) return

            const validation = imageSchema.safeParse(file)

            if (!validation.success) {
              toast.error(validation.error.issues[0].message)
              event.target.value = ''
              return
            }

            setSelectedPhoto(file)
          }}
          className="mt-4 block w-full text-sm text-slate-500 disabled:cursor-not-allowed disabled:opacity-50"
        />

        <button
          type="button"
          onClick={() => {
            if (!selectedPhoto) return

            uploadMutation.mutate(selectedPhoto, {
              onSuccess: () => {
                toast.success('Profile photo updated successfully')
                setSelectedPhoto(null)
                setFileInputKey((currentKey) => currentKey + 1)
              },
              onError: (error) => {
                if (isNetworkError(error)) {
                  return
                }

                toast.error('Failed to upload profile photo')
              },
            })
          }}
          disabled={!selectedPhoto || uploadMutation.isPending}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploadMutation.isPending ? 'Uploading...' : 'Upload Photo'}
        </button>
      </div>
    </section>
  )
}

export default SettingsPage
