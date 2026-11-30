function AuthLoading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="size-9 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

        <p className="text-sm text-gray-500">Restoring session...</p>
      </div>
    </div>
  )
}

export default AuthLoading
