/**
 * OPTIMIZATION: memo() prevents re-render if props haven't changed.
 * useAnimatedNumber animates value changes smoothly.
 */
import React, { memo } from 'react'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'
import { fmt } from '../../utils/constants'
import clsx from 'clsx'

const StatCard = memo(function StatCard({ label, value, icon, colorClass, subtitle, delay = 0, glow }) {
  const animated = useAnimatedNumber(value)

  return (
    <div
      className={clsx(
        'card card-hover p-5 cursor-default animate-fade-up',
        glow && 'shadow-glow-blue'
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="stat-label">{label}</span>
        <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center text-base', colorClass + '/20')}>
          <span>{icon}</span>
        </div>
      </div>
      <div className={clsx('stat-value', colorClass)}>{fmt(animated)}</div>
      {subtitle && <p className="text-xs text-white/30 mt-1">{subtitle}</p>}
    </div>
  )
})

export default StatCard
