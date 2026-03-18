/**
 * OPTIMIZATION: memo() — only re-renders when tx or onDelete changes.
 */
import React, { memo, useState } from 'react'
import { CATEGORIES, fmt } from '../../utils/constants'
import clsx from 'clsx'

const TxItem = memo(function TxItem({ tx, onDelete, style }) {
  const [hovered, setHovered] = useState(false)
  const cat = CATEGORIES[tx.category] || CATEGORIES.Other
  const isIncome = tx.type === 'income'

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={clsx(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150',
        hovered ? 'bg-white/[0.05]' : 'bg-transparent'
      )}
      style={style}
    >
      {/* Category icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{ background: cat.bg }}
      >
        {cat.icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white/90 truncate">{tx.description}</p>
        <p className="text-xs text-white/30 mt-0.5">{tx.category} · {tx.date}</p>
      </div>

      {/* Amount */}
      <span className={clsx(
        'font-mono text-sm font-medium flex-shrink-0',
        isIncome ? 'text-emerald-400' : 'text-red-400'
      )}>
        {isIncome ? '+' : '-'}{fmt(tx.amount)}
      </span>

      {/* Delete button - appears on hover */}
      <button
        onClick={() => onDelete(tx.id)}
        className={clsx(
          'w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0',
          'bg-red-500/10 text-red-400 border border-red-500/20',
          'hover:bg-red-500/20 transition-all duration-150',
          hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        )}
        style={{ transition: 'opacity 0.15s, transform 0.15s' }}
        aria-label="Delete transaction"
      >
        ✕
      </button>
    </div>
  )
})

export default TxItem
