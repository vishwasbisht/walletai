/**
 * OPTIMIZATION:
 * - useCallback on handleSubmit so it doesn't recreate on every render
 * - Controlled inputs with local state (doesn't touch global store until submit)
 * - Form validation runs only on submit, not every keystroke
 */
import React, { useState, useCallback } from 'react'
import useStore from '../store/useStore'
import { EXPENSE_CATS, INCOME_CATS } from '../utils/constants'
import clsx from 'clsx'

export default function AddEntry() {
  const addTransaction = useStore(s => s.addTransaction)
  const budget         = useStore(s => s.budget)
  const setBudget      = useStore(s => s.setBudget)

  const [type, setType]         = useState('expense')
  const [amount, setAmount]     = useState('')
  const [description, setDesc]  = useState('')
  const [category, setCategory] = useState('Food')
  const [date, setDate]         = useState(new Date().toISOString().split('T')[0])
  const [note, setNote]         = useState('')
  const [budgetVal, setBudgetVal] = useState(budget || '')
  const [errors, setErrors]     = useState({})
  const [toast, setToast]       = useState(null)

  const cats = type === 'income' ? INCOME_CATS : EXPENSE_CATS

  const showToast = (msg, kind = 'success') => {
    setToast({ msg, kind })
    setTimeout(() => setToast(null), 2500)
  }

  // OPTIMIZATION: useCallback — stable reference, no re-creation on re-render
  const handleSubmit = useCallback(() => {
    const errs = {}
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) errs.amount = 'Enter a valid positive amount'
    if (!description.trim()) errs.desc = 'Description is required'
    setErrors(errs)
    if (Object.keys(errs).length) return

    addTransaction({ type, amount: parseFloat(amount), description: description.trim(), category, date, note: note.trim() })
    setAmount(''); setDesc(''); setNote(''); setErrors({})
    showToast(`${type === 'income' ? 'Income' : 'Expense'} added successfully!`)
  }, [type, amount, description, category, date, note, addTransaction])

  const handleBudget = useCallback(() => {
    const v = parseFloat(budgetVal)
    if (!v || v <= 0) return
    setBudget(v)
    showToast(`Budget set to ₹${v.toLocaleString('en-IN')}`)
  }, [budgetVal, setBudget])

  const inputCls = (hasErr) => clsx(
    'input-base',
    hasErr && 'border-red-500/60 focus:border-red-500/80 focus:ring-red-500/15'
  )

  const isIncome = type === 'income'

  return (
    <div className="flex flex-col gap-5 max-w-lg">
      {/* Header */}
      <div className="animate-fade-up">
        <h1 className="text-2xl font-semibold text-white">Add Transaction</h1>
        <p className="text-sm text-white/30 mt-0.5">Log your income or expenses</p>
      </div>

      {/* Toast */}
      {toast && (
        <div className={clsx(
          'flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium animate-bounce-in',
          toast.kind === 'success'
            ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400'
            : 'bg-red-500/10 border border-red-500/25 text-red-400'
        )}>
          {toast.kind === 'success' ? '✓' : '✕'} {toast.msg}
        </div>
      )}

      {/* Main form card */}
      <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>

        {/* Type toggle */}
        <div className="flex gap-0 mb-6 bg-white/[0.04] p-1 rounded-xl">
          {['expense', 'income'].map(t => (
            <button
              key={t}
              onClick={() => { setType(t); setCategory(t === 'income' ? 'Salary' : 'Food') }}
              className={clsx(
                'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                type === t
                  ? t === 'income'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/25'
                    : 'bg-red-500/20 text-red-400 border border-red-500/25'
                  : 'text-white/30 hover:text-white/60 border border-transparent'
              )}
            >
              {t === 'income' ? '↑ Income' : '↓ Expense'}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {/* Amount */}
          <div>
            <label className="block text-xs font-medium text-white/40 uppercase tracking-widest mb-2">
              Amount (₹)
            </label>
            <input
              type="number" min="0" step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className={clsx(inputCls(errors.amount), 'font-mono text-2xl font-semibold py-3')}
            />
            {errors.amount && <p className="text-xs text-red-400 mt-1.5">{errors.amount}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-white/40 uppercase tracking-widest mb-2">
              Description
            </label>
            <input
              type="text" placeholder="What was this for?"
              value={description}
              onChange={e => setDesc(e.target.value)}
              className={inputCls(errors.desc)}
            />
            {errors.desc && <p className="text-xs text-red-400 mt-1.5">{errors.desc}</p>}
          </div>

          {/* Category + Date row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-white/40 uppercase tracking-widest mb-2">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className="input-base">
                {cats.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-white/40 uppercase tracking-widest mb-2">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-base" />
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-medium text-white/40 uppercase tracking-widest mb-2">
              Note <span className="normal-case text-white/20">(optional)</span>
            </label>
            <textarea
              rows={2} placeholder="Any extra details..."
              value={note}
              onChange={e => setNote(e.target.value)}
              className="input-base resize-none"
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            className={clsx(
              'w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98]',
              isIncome
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-[0_4px_16px_rgba(16,185,129,0.3)]'
                : 'bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white shadow-[0_4px_16px_rgba(239,68,68,0.25)]'
            )}
          >
            {isIncome ? '↑ Add Income' : '↓ Add Expense'}
          </button>
        </div>
      </div>

      {/* Budget card */}
      <div className="card p-5 animate-fade-up" style={{ animationDelay: '120ms' }}>
        <p className="text-xs font-medium text-white/40 uppercase tracking-widest mb-3">Monthly Budget</p>
        <div className="flex gap-2">
          <input
            type="number" min="0"
            placeholder="Set monthly budget (₹)"
            value={budgetVal}
            onChange={e => setBudgetVal(e.target.value)}
            className="input-base"
          />
          <button onClick={handleBudget} className="btn-ghost flex-shrink-0">Set</button>
        </div>
        {budget > 0 && (
          <p className="text-xs text-emerald-400 mt-2.5">
            ✓ Current: ₹{budget.toLocaleString('en-IN')}
          </p>
        )}
      </div>
    </div>
  )
}
