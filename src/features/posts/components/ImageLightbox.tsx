import { useEffect, useId, useRef, useState } from 'react'

interface ImageLightboxProps {
  src: string
  alt: string
  className?: string
}

function ImageLightbox({ src, alt, className = '' }: ImageLightboxProps) {
  const [isOpen, setIsOpen] = useState(false)

  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    }

    if (!isOpen && dialog.open) {
      dialog.close()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [isOpen])

  function handleClose() {
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-label={`Open image: ${alt}`}
        onClick={() => setIsOpen(true)}
        className={`relative block aspect-video w-full overflow-hidden rounded-lg bg-slate-200 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-slate-900 ${className}`}
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl"
        />

        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="relative z-10 h-full w-full object-contain"
        />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close()
          }
        }}
        className="m-auto max-h-[95dvh] max-w-[95vw] overflow-visible bg-transparent p-0 text-white backdrop:bg-black/90"
      >
        <div className="relative">
          <h2 id={titleId} className="sr-only">
            Image preview
          </h2>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close image preview"
            className="absolute right-3 top-3 z-20 flex size-11 items-center justify-center rounded-full bg-black/60 text-xl text-white shadow-lg transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            &times;
          </button>
          <img
            src={src}
            alt={alt}
            decoding="async"
            className="max-h-[85dvh] max-w-[95vw] rounded-lg object-contain"
          />
        </div>
      </dialog>
    </>
  )
}

export default ImageLightbox
