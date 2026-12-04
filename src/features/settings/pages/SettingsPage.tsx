import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { useRestoreSession } from '@/features/auth/hooks/useRestoreSession'
import { useUploadProfilePhoto } from '@/features/auth/hooks/useUploadProfilePhoto'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function SettingsPage() {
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

        <input
          key={fileInputKey}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0]

            if (!file) return

            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
              toast.error('Please select a JPEG, PNG, or WebP image.')
              event.target.value = ''
              return
            }

            if (file.size > MAX_FILE_SIZE) {
              toast.error('Image size must not exceed 5 MB.')
              event.target.value = ''
              return
            }

            setSelectedPhoto(file)
          }}
          className="mt-4 block w-full text-sm text-slate-500"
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
              onError: () => {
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
