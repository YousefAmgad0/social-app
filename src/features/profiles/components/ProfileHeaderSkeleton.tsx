function ProfileHeaderSkeleton() {
  return (
    <section
      aria-label="Loading profile"
      aria-busy="true"
      className="animate-pulse"
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="size-24 rounded-full bg-gray-200 dark:bg-gray-700" />

        <div className="flex w-full flex-col items-center gap-3 sm:items-start">
          <div className="h-7 w-40 rounded bg-gray-200 dark:bg-gray-700" />

          <div className="h-4 w-28 rounded bg-gray-200 dark:bg-gray-700" />

          <div className="mt-2 flex gap-5">
            <div className="h-5 w-20 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-5 w-20 rounded bg-gray-200 dark:bg-gray-700" />
          </div>

          <div className="mt-2 h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>
    </section>
  )
}

export default ProfileHeaderSkeleton
