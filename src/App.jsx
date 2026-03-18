/**
 * OPTIMIZATION:
 * - React.lazy() + Suspense = code splitting: each page is a separate chunk,
 *   loaded only when the user navigates to it. Faster initial load.
 * - useStore selector subscribes only to activeTab, not the whole store.
 * - Pages are keyed by activeTab so React resets their scroll position.
 */
import React, { lazy, Suspense, memo } from 'react'
import Sidebar from './components/layout/Sidebar'
import useStore from './store/useStore'

// Lazy-load pages → each becomes its own JS chunk (code splitting)
const Dashboard    = lazy(() => import('./pages/Dashboard'))
const AddEntry     = lazy(() => import('./pages/AddEntry'))
const Transactions = lazy(() => import('./pages/Transactions'))
const Charts       = lazy(() => import('./pages/Charts'))
const AIAdvisor    = lazy(() => import('./pages/AIAdvisor'))

const PAGE_MAP = {
  dashboard:    Dashboard,
  add:          AddEntry,
  transactions: Transactions,
  charts:       Charts,
  ai:           AIAdvisor,
}

// Loading skeleton shown while lazy chunk is downloading
const PageSkeleton = memo(function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4 animate-pulse">
      <div className="h-8 w-48 bg-white/[0.05] rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[0,1,2,3].map(i => <div key={i} className="h-24 bg-white/[0.03] rounded-2xl border border-white/[0.05]" />)}
      </div>
      <div className="h-64 bg-white/[0.03] rounded-2xl border border-white/[0.05]" />
      <div className="h-48 bg-white/[0.03] rounded-2xl border border-white/[0.05]" />
    </div>
  )
})

export default function App() {
  // OPTIMIZATION: shallow selector — only re-renders when activeTab changes
  const activeTab   = useStore(s => s.activeTab)
  const setActiveTab = useStore(s => s.setActiveTab)

  const ActivePage = PAGE_MAP[activeTab] || Dashboard

  return (
    <div className="flex min-h-screen bg-surface-950">
      {/* Sidebar */}
      <Sidebar active={activeTab} onNav={setActiveTab} />

      {/* Main content */}
      <main className="flex-1 md:ml-56 px-4 py-6 md:px-8 md:py-8 pb-24 md:pb-8 max-w-4xl">
        {/* key forces React to unmount/remount on tab change → triggers entrance animations */}
        <Suspense fallback={<PageSkeleton />}>
          <div key={activeTab} className="page-enter">
            <ActivePage />
          </div>
        </Suspense>
      </main>
    </div>
  )
}
