/**
 * OPTIMIZATION:
 * - useMemo for all derived data (totals, chart data, category rankings)
 * - memo() on child components to prevent cascade re-renders
 * - Staggered animations via animationDelay (CSS only, no JS)
 */
import React, { useMemo, memo } from 'react'
import { Bar } from 'react-chartjs-2'
import '../components/charts/ChartConfig.js'
import useStore from '../store/useStore'
import StatCard from '../components/ui/StatCard'
import TxItem from '../components/ui/TxItem'
import { CATEGORIES, fmt } from '../utils/constants'
import { TOOLTIP_OPTS, GRID_COLOR, TICK_COLOR, TICK_FONT, TICK_Y_CB } from '../components/charts/ChartConfig'
import clsx from 'clsx'

// ── Budget progress bar ──────────────────────────────────────────────────────
const BudgetBar = memo(function BudgetBar({ budget, spent }) {
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0
  const color =
    pct >= 100 ? 'bg-red-500' :
    pct >= 80  ? 'bg-amber-500' :
                 'bg-gradient-to-r from-brand-500 to-emerald-500'

  return (
    <div className="card p-5 animate-fade-up" style={{ animationDelay: '180ms' }}>
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-medium text-white/70">Monthly Budget</span>
        <span className={clsx('font-mono text-sm', pct >= 100 ? 'text-red-400' : pct >= 80 ? 'text-amber-400' : 'text-emerald-400')}>
          {fmt(spent)} / {fmt(budget)}
        </span>
      </div>
      <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all duration-1000 ease-out', color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-white/30 mt-2">
        {pct >= 100 ? '⚠️ Budget exceeded! Review your expenses.' :
         pct >= 80  ? `⚡ ${100 - pct}% remaining — approaching limit.` :
                      `✓ ${100 - pct}% remaining — you're on track.`}
      </p>
    </div>
  )
})

// ── Category progress bars ────────────────────────────────────────────────────
const CategoryBars = memo(function CategoryBars({ catTotals }) {
  const entries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const max = entries[0]?.[1] || 1

  if (!entries.length) return (
    <div className="flex items-center justify-center h-32 text-white/20 text-sm">No expenses yet</div>
  )

  return (
    <div className="flex flex-col gap-3">
      {entries.map(([cat, amt], i) => {
        const c = CATEGORIES[cat] || CATEGORIES.Other
        return (
          <div key={cat} className="animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-white/60 flex items-center gap-1.5">
                <span>{c.icon}</span>{cat}
              </span>
              <span className="font-mono text-white/40">{fmt(amt)}</span>
            </div>
            <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${(amt / max) * 100}%`, background: c.color }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
})

// ── Dashboard ─────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const transactions   = useStore(s => s.transactions)
  const budget         = useStore(s => s.budget)
  const deleteTransaction = useStore(s => s.deleteTransaction)
  const setActiveTab   = useStore(s => s.setActiveTab)

  // OPTIMIZATION: useMemo so these don't recompute on every render
  const { income, expense, balance } = useMemo(() => {
    const income  = transactions.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0)
    const expense = transactions.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0)
    return { income, expense, balance: income - expense }
  }, [transactions])

  const thisMonth = new Date().toISOString().slice(0, 7)
  const monthExpense = useMemo(() =>
    transactions.filter(t => t.type === 'expense' && t.date.startsWith(thisMonth))
      .reduce((a, t) => a + t.amount, 0),
  [transactions, thisMonth])

  const catTotals = useMemo(() => {
    const map = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount
    })
    return map
  }, [transactions])

  const barData = useMemo(() => {
    const months = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i)
      months.push(d.toISOString().slice(0, 7))
    }
    return {
      labels: months.map(m => new Date(m + '-01').toLocaleString('default', { month: 'short' })),
      datasets: [
        {
          label: 'Income',
          data: months.map(m => transactions.filter(t => t.type === 'income' && t.date.startsWith(m)).reduce((a, t) => a + t.amount, 0)),
          backgroundColor: 'rgba(52,211,153,0.75)', borderRadius: 5, borderSkipped: false,
        },
        {
          label: 'Expenses',
          data: months.map(m => transactions.filter(t => t.type === 'expense' && t.date.startsWith(m)).reduce((a, t) => a + t.amount, 0)),
          backgroundColor: 'rgba(248,113,113,0.75)', borderRadius: 5, borderSkipped: false,
        },
      ],
    }
  }, [transactions])

  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: TOOLTIP_OPTS },
    scales: {
      x: { grid: { color: GRID_COLOR }, ticks: { color: TICK_COLOR, font: TICK_FONT } },
      y: { grid: { color: GRID_COLOR }, ticks: { color: TICK_COLOR, font: TICK_FONT, callback: TICK_Y_CB } },
    },
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="animate-fade-up">
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="text-sm text-white/30 mt-0.5">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Balance"    value={balance}      icon="◎" colorClass="text-brand-400"   subtitle="Net total"            delay={0}   />
        <StatCard label="Income"     value={income}       icon="↑" colorClass="text-emerald-400" subtitle="All time"             delay={60}  />
        <StatCard label="Expenses"   value={expense}      icon="↓" colorClass="text-red-400"     subtitle="All time"             delay={120} />
        <StatCard label="This Month" value={monthExpense} icon="📅" colorClass="text-amber-400"  subtitle={budget ? `${Math.min(100,Math.round((monthExpense/budget)*100))}% of budget` : 'No budget'} delay={180} />
      </div>

      {/* Budget bar (only if set) */}
      {budget > 0 && <BudgetBar budget={budget} spent={monthExpense} />}

      {/* Chart + categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5 animate-fade-up" style={{ animationDelay: '220ms' }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-medium text-white/40 uppercase tracking-widest">6-Month Overview</p>
            <div className="flex gap-3 text-xs text-white/30">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-emerald-400 inline-block" />Income</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-red-400 inline-block" />Expenses</span>
            </div>
          </div>
          <div className="h-48">
            <Bar data={barData} options={chartOpts} />
          </div>
        </div>

        <div className="card p-5 animate-fade-up" style={{ animationDelay: '260ms' }}>
          <p className="text-xs font-medium text-white/40 uppercase tracking-widest mb-4">Top Categories</p>
          <CategoryBars catTotals={catTotals} />
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card p-5 animate-fade-up" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-white/40 uppercase tracking-widest">Recent Transactions</p>
          {transactions.length > 5 && (
            <button onClick={() => setActiveTab('transactions')}
              className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
              View all →
            </button>
          )}
        </div>

        {transactions.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-white/20">
            <span className="text-4xl">📭</span>
            <p className="text-sm">No transactions yet</p>
            <button onClick={() => setActiveTab('add')}
              className="btn-primary text-xs px-4 py-2">
              + Add your first entry
            </button>
          </div>
        ) : (
          <div className="flex flex-col">
            {transactions.slice(0, 7).map((tx, i) => (
              <TxItem
                key={tx.id} tx={tx} onDelete={deleteTransaction}
                style={{ animationDelay: `${i * 35}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
