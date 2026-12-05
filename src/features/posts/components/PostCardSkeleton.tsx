
function PostCardSkeleton() {
  return (
    <article
      aria-label="Loading post"
      className="animate-pulse rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5"
    >
      {/* Author placeholder */}
      <header className="flex items-center gap-3">
        <div className="h-11 w-11 shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />

        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-2.5 w-20 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      </header>

      {/* Post body placeholder */}
      <div className="mt-5 space-y-2">
        <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
      </div>

      {/* Post image placeholder */}
      <div className="mt-4 h-48 rounded-lg bg-slate-200 dark:bg-slate-700" />

      {/* Footer placeholder */}
      <footer className="mt-4 flex gap-5 border-t border-slate-100 pt-3 dark:border-slate-700">
        <div className="h-3 w-14 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-700" />
      </footer>
    </article>
  )
}

export default PostCardSkeleton
