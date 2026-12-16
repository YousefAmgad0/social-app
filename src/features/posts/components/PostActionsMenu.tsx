import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

interface PostActionsMenuProps {
  buttonRef: RefObject<HTMLButtonElement | null>
  onEdit: () => void
  onDelete: () => void
  itemLabel?: string
}

function PostActionsMenu({
  buttonRef,
  onEdit,
  onDelete,
  itemLabel = 'post',
}: PostActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    menuRef.current
      ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
      ?.focus()

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, buttonRef])

  function handleEdit() {
    setIsOpen(false)
    onEdit()
  }

  function handleDelete() {
    setIsOpen(false)
    onDelete()
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${itemLabel} actions`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="flex size-9 items-center justify-center rounded-full text-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
      >
        <span aria-hidden="true">···</span>
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={`${itemLabel} actions`}
          className="absolute right-0 top-full z-10 mt-2 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleEdit}
            className="w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:bg-slate-700"
          >
            Edit {itemLabel}
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleDelete}
            className="w-full rounded-md px-3 py-2 text-left text-sm text-red-600 transition hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none dark:text-red-400 dark:hover:bg-red-950/30 dark:focus-visible:bg-red-950/30"
          >
            Delete {itemLabel}
          </button>
        </div>
      )}
    </div>
  )
}

export default PostActionsMenu
