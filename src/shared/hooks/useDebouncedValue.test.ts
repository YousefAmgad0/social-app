
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'

describe('useDebouncedValue', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useDebouncedValue('hello'))

    expect(result.current).toBe('hello')
  })

  it('updates the value after the delay', () => {
    vi.useFakeTimers()

    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value),
      {
        initialProps: { value: 'hello' },
      },
    )

    rerender({ value: 'hello world' })

    expect(result.current).toBe('hello')

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(result.current).toBe('hello world')
  })

  it('resets the delay when the value changes again', () => {
    vi.useFakeTimers()

    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value),
      {
        initialProps: { value: 'hello' },
      },
    )

    rerender({ value: 'hello world' })

    act(() => {
      vi.advanceTimersByTime(200)
    })

    rerender({ value: 'hello again' })

    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(result.current).toBe('hello')

    act(() => {
      vi.advanceTimersByTime(100)
    })

    expect(result.current).toBe('hello again')
  })
})
