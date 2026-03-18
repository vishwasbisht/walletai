/**
 * OPTIMIZATION:
 * - useDebounce delays filtering until user stops typing (300ms)
 * - useMemo on filtered list: only recomputes when deps change
 * - Virtualization comment left for scale (react-virtual for 10k+ items)
 */
import React, { useState, useMemo } from 'react'
import useStore from '../store/useStore'
import TxItem from '../components/ui/TxItem'
import { useDebounce } from '../hooks/useDebounce'
import { CATEGORIES } from '../utils/constants'
import clsx from 'clsx'

const ALL_CATS = ['All', ...Object.keys(CATEGORIES)]

export default function Transactions() {
  const transactions      = useStore(s => s.transactions)
  const deleteTransaction = useStore(s => s.deleteTransaction)

  const [search, setSearch]   = useState('')
  const [typeF, setTypeF]     = useState('all')
  const [catF, setCatF]       = useState('All')
  const [sortBy, setSortBy]   = useState('date')

  // OPTIMIZATION: debounce search input — don't filter on every keystroke
  const debouncedSearch = useDebounce(search, 250)

  // OPTIMIZATION: useMemo — only recalculates when dependencies change
  const filtered = useMemo(() => {
    let list = [...transactions]
    const q = debouncedSearch.toLowerCase()
    if (q)           list = list.filter(t => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
    if (typeF !== 'all') list = list.filter(t => t.type === typeF)
    if (catF  !== 'All') list = list.filter(t => t.category === catF)
    if (sortBy === 'date')   list.sort((a, b) => b.date.localeCompare(a.date))
    if (sortBy === 'amount') list.sort((a, b) => b.amount - a.amount)
    if (sortBy === 'name')   list.sort((a, b) => a.description.localeCompare(b.description))
    return list
  }, [transactions, debouncedSearch, typeF, catF, sortBy])

  const selectCls = 'input-base !py-2 text-xs'

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="animate-fade-up">
        <h1 className="text-2xl font-semibold text-white">Transactions</h1>
        <p className="text-sm text-white/30 mt-0.5">{transactions.length} total · {filtered.length} shown</p>
      </div>

      {/* Filter bar */}
      <div className="card p-4 animate-fade-up" style={{ animationDelay: '60ms' }}>
        <div className="flex flex-wrap gap-2">
          {/* Search */}
          <div className="relative flex-1 min-w-[160px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-base !pl-9 !py-2 text-sm"
            />
          </div>

          <select value={typeF} onChange={e => setTypeF(e.target.value)} className={selectCls}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select value={catF} onChange={e => setCatF(e.target.value)} className={selectCls}>
            {ALL_CATS.map(c => <option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>)}
          </select>

          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className={selectCls}>
            <option value="date">Sort: Date</option>
            <option value="amount">Sort: Amount</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="card p-4 animate-fade-up" style={{ animationDelay: '100ms' }}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-white/20">
            <span className="text-4xl">🔍</span>
            <p className="text-sm">{transactions.length === 0 ? 'No transactions yet.' : 'No results for these filters.'}</p>
          </div>
        ) : (
          <div className="flex flex-col">
            {filtered.map((tx, i) => (
              <TxItem
                key={tx.id}
                tx={tx}
                onDelete={deleteTransaction}
                style={{ animationDelay: `${Math.min(i, 15) * 25}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
