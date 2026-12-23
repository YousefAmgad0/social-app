import { useRef } from 'react'
import type { KeyboardEvent } from 'react'

import type { PostsSource } from '@/features/posts/types/post.types'

interface FeedTabsProps {
  activeTab: PostsSource
  onTabChange: (tab: PostsSource) => void
}

const tabs: { value: PostsSource; label: string }[] = [
  { value: 'all', label: 'For You' },
  { value: 'following', label: 'Following' },
]

function FeedTabs({ activeTab, onTabChange }: FeedTabsProps) {
  // Accessibility: Keep references to tabs so keyboard navigation can move focus.
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Accessibility: Support arrow keys and Home/End according to the tab keyboard pattern.
  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) {
    let nextIndex: number

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % tabs.length
        break
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = tabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()

    const nextTab = tabs[nextIndex]

    onTabChange(nextTab.value)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <>
      {/* Accessibility: Expose the feed switcher as a labelled tab list. */}
      <div
        role="tablist"
        aria-label="Post feeds"
        className="flex gap-2 border-b border-slate-200 dark:border-slate-700"
      >
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.value

          return (
            <button
              key={tab.value}
              ref={(element) => {
                tabRefs.current[index] = element
              }}
              type="button"
              // Accessibility: Expose each button as a tab and connect it to the feed panel.
              role="tab"
              id={tab.value === 'all' ? 'for-you-tab' : 'following-tab'}
              aria-selected={isActive}
              aria-controls="feed-panel"
              // Accessibility: Only the active tab participates in normal Tab navigation.
              tabIndex={isActive ? 0 : -1}
              onClick={() => onTabChange(tab.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`border-b-2 px-4 py-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                isActive
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
    </>
  )
}

export default FeedTabs
