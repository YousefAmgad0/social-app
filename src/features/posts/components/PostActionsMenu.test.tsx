import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import PostActionsMenu from '@/features/posts/components/PostActionsMenu'

describe('PostActionsMenu', () => {
  it('renders the actions button with the correct accessible name', () => {
    const buttonRef = { current: null }

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'post actions' }),
    ).toBeInTheDocument()
  })

  it('opens the menu and displays edit and delete actions', () => {
    const buttonRef = { current: null }

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(
      screen.getByRole('menuitem', { name: 'Edit post' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('menuitem', { name: 'Delete post' }),
    ).toBeInTheDocument()
  })

  it('closes the menu when clicking outside and returns focus to the trigger', () => {
    const buttonRef = { current: null }

    render(
      <>
        <PostActionsMenu
          buttonRef={buttonRef}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
        <button type="button">Outside button</button>
      </>,
    )

    const trigger = screen.getByRole('button', { name: 'post actions' })

    fireEvent.click(trigger)
    expect(screen.getByRole('menu')).toBeInTheDocument()

    fireEvent.pointerDown(
      screen.getByRole('button', { name: 'Outside button' }),
    )

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes the menu when pressing Escape and returns focus to the trigger', () => {
    const buttonRef = { current: null }

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'post actions' })

    fireEvent.click(trigger)
    expect(screen.getByRole('menu')).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('moves focus to the next item with ArrowDown', () => {
    const buttonRef = { current: null }

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))

    const editItem = screen.getByRole('menuitem', { name: 'Edit post' })
    const deleteItem = screen.getByRole('menuitem', { name: 'Delete post' })

    expect(editItem).toHaveFocus()

    fireEvent.keyDown(editItem, { key: 'ArrowDown' })

    expect(deleteItem).toHaveFocus()
  })

  it('wraps focus to the last item with ArrowUp', () => {
    const buttonRef = { current: null }

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))

    const editItem = screen.getByRole('menuitem', { name: 'Edit post' })
    const deleteItem = screen.getByRole('menuitem', { name: 'Delete post' })

    fireEvent.keyDown(editItem, { key: 'ArrowUp' })

    expect(deleteItem).toHaveFocus()
  })

  it('moves focus to the first item with Home', () => {
    const buttonRef = { current: null }

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))

    const editItem = screen.getByRole('menuitem', { name: 'Edit post' })
    const deleteItem = screen.getByRole('menuitem', { name: 'Delete post' })

    fireEvent.keyDown(editItem, { key: 'ArrowDown' })
    expect(deleteItem).toHaveFocus()

    fireEvent.keyDown(deleteItem, { key: 'Home' })

    expect(editItem).toHaveFocus()
  })

  it('moves focus to the last item with End', () => {
    const buttonRef = { current: null }

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))

    const editItem = screen.getByRole('menuitem', { name: 'Edit post' })
    const deleteItem = screen.getByRole('menuitem', { name: 'Delete post' })

    fireEvent.keyDown(editItem, { key: 'End' })

    expect(deleteItem).toHaveFocus()
  })

  it('calls onEdit when selecting the edit action', () => {
    const buttonRef = { current: null }
    const onEdit = vi.fn()

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={onEdit}
        onDelete={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Edit post' }))

    expect(onEdit).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('calls onDelete when selecting the delete action', () => {
    const buttonRef = { current: null }
    const onDelete = vi.fn()

    render(
      <PostActionsMenu
        buttonRef={buttonRef}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete post' }))

    expect(onDelete).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
