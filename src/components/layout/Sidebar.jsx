/**
 * OPTIMIZATION: memo() — Sidebar only re-renders when activeTab changes.
 */
import React, { memo } from 'react'
import clsx from 'clsx'

const NAV = [
  { id: 'dashboard',    icon: '⬡',  label: 'Dashboard' },
  { id: 'add',          icon: '+',  label: 'Add Entry' },
  { id: 'transactions', icon: '↕',  label: 'Transactions' },
  { id: 'charts',       icon: '◑',  label: 'Charts' },
  { id: 'ai',           icon: '✦',  label: 'AI Advisor', badge: 'AI' },
]

const Sidebar = memo(function Sidebar({ active, onNav }) {
  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex flex-col fixed top-0 left-0 h-full w-56 bg-surface-900 border-r border-white/[0.06] z-50">
        {/* Logo */}
        <div className="px-5 pt-7 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center text-sm font-bold">
              ₹
            </div>
            <div>
              <p className="text-sm font-semibold text-white leading-tight">WalletAI</p>
              <p className="text-[10px] text-white/30">Smart Finance</p>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 flex flex-col gap-0.5">
          {NAV.map(item => (
            <NavItem key={item.id} item={item} active={active === item.id} onClick={() => onNav(item.id)} />
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/[0.06]">
          <p className="text-[11px] text-white/20 leading-relaxed">
            Powered by{' '}
            <span className="text-brand-400">Gemini AI</span>
          </p>
        </div>
      </aside>

      {/* ── Mobile bottom nav ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-900/95 backdrop-blur border-t border-white/[0.06] flex">
        {NAV.map(item => (
          <button
            key={item.id}
            onClick={() => onNav(item.id)}
            className={clsx(
              'flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
              active === item.id ? 'text-brand-400' : 'text-white/30'
            )}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  )
})

function NavItem({ item, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
        active
          ? 'bg-brand-600/15 text-brand-400 border border-brand-500/20'
          : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04] border border-transparent'
      )}
    >
      <span className="text-base w-5 text-center">{item.icon}</span>
      <span className="flex-1 text-left">{item.label}</span>
      {item.badge && (
        <span className="text-[9px] font-bold px-1.5 py-0.5 bg-brand-500/20 text-brand-400 rounded-full tracking-wider">
          {item.badge}
        </span>
      )}
    </button>
  )
}

export default Sidebar
