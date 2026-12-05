import type { PostsSource } from '@/features/posts/types/post.types'

interface FeedTabsProps {
  activeTab: PostsSource
  onTabChange: (tab: PostsSource) => void
}

function FeedTabs({ activeTab, onTabChange }: FeedTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Post feeds"
      className="flex gap-2 border-b border-slate-200 dark:border-slate-700"
    >
      <button
        type="button"
        role="tab"
        id="for-you-tab"
        aria-selected={activeTab === 'all'}
        aria-controls="feed-panel"
        onClick={() => onTabChange('all')}
        className={`border-b-2 px-4 py-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
          activeTab === 'all'
            ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
            : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
      >
        For You
      </button>

      <button
        type="button"
        role="tab"
        id="following-tab"
        aria-selected={activeTab === 'following'}
        aria-controls="feed-panel"
        onClick={() => onTabChange('following')}
        className={`border-b-2 px-4 py-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
          activeTab === 'following'
            ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
            : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
      >
        Following
      </button>
    </div>
  )
}

export default FeedTabs
