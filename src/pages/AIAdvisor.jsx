/**
 * AIAdvisor page — shows cooldown timer, retry status, and rate limit feedback
 */
import React, { useState, useRef, useEffect, memo, useCallback } from 'react'
import useStore from '../store/useStore'
import { useAI } from '../hooks/useAI'
import { AI_CHIPS } from '../utils/constants'
import clsx from 'clsx'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const KEY_SET = API_KEY && API_KEY !== 'your_gemini_api_key_here'

// ── Single chat bubble ────────────────────────────────────────────────────────
const Bubble = memo(function Bubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={clsx('flex gap-2.5 animate-slide-in', isUser && 'flex-row-reverse')}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
          ✦
        </div>
      )}
      <div className="flex flex-col gap-1 max-w-[80%]">
        {/* Retry status shown above bubble while waiting */}
        {msg.retryInfo && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-400">
            <span className="w-3 h-3 border border-amber-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            {msg.retryInfo}
          </div>
        )}
        <div className={clsx(
          'px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap',
          isUser
            ? 'bg-brand-600 text-white rounded-tr-sm'
            : 'bg-white/[0.05] border border-white/[0.07] text-white/80 rounded-tl-sm'
        )}>
          {msg.content}
          {msg.loading && !msg.retryInfo && (
            <span className="inline-flex gap-1 ml-2">
              {[0, 1, 2].map(i => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-white/40 inline-block animate-pulse-slow"
                  style={{ animationDelay: `${i * 200}ms` }} />
              ))}
            </span>
          )}
        </div>
      </div>
    </div>
  )
})

// ── AI Advisor page ───────────────────────────────────────────────────────────
export default function AIAdvisor() {
  const transactions = useStore(s => s.transactions)
  const budget       = useStore(s => s.budget)

  const { messages, loading, cooldown, waitHint, sendMessage, clearChat } = useAI(transactions, budget)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(() => {
    const text = input.trim()
    if (!text || loading || cooldown > 0) return
    setInput('')
    sendMessage(text)
  }, [input, loading, cooldown, sendMessage])

  const handleChip = useCallback((msg) => {
    if (loading || cooldown > 0) return
    sendMessage(msg)
    inputRef.current?.focus()
  }, [loading, cooldown, sendMessage])

  const isDisabled = loading || cooldown > 0

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Header */}
      <div className="flex items-start justify-between animate-fade-up">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold text-white">AI Advisor</h1>
            <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20 text-[9px] tracking-widest">
              GEMINI
            </span>
          </div>
          <p className="text-sm text-white/30 mt-0.5">Personalized advice from your actual data</p>
        </div>
        <button onClick={clearChat} className="btn-ghost text-xs py-2">↺ Clear</button>
      </div>

      {/* API key warning */}
      {!KEY_SET && (
        <div className="card p-4 border-amber-500/20 bg-amber-500/[0.05] animate-fade-up" style={{ animationDelay: '60ms' }}>
          <p className="text-xs text-amber-400 leading-relaxed">
            <strong>⚠️ Gemini API Key Required</strong> — Open{' '}
            <code className="bg-black/30 px-1.5 py-0.5 rounded text-[11px]">.env</code> and set{' '}
            <code className="bg-black/30 px-1.5 py-0.5 rounded text-[11px]">VITE_GEMINI_API_KEY</code>.
            Get your <strong>free</strong> key at{' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-brand-400 underline underline-offset-2">
              aistudio.google.com/apikey
            </a>
            , then restart: <code className="bg-black/30 px-1.5 py-0.5 rounded text-[11px]">npm run dev</code>
          </p>
        </div>
      )}

      {/* Cooldown banner */}
      {cooldown > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/25 animate-fade-in">
          <div className="relative w-9 h-9 flex-shrink-0">
            {/* Circular progress ring */}
            <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(245,158,11,0.2)" strokeWidth="3" />
              <circle cx="18" cy="18" r="15" fill="none" stroke="#f59e0b" strokeWidth="3"
                strokeDasharray={`${(cooldown / 60) * 94} 94`}
                strokeLinecap="round" style={{ transition: 'stroke-dasharray 1s linear' }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-amber-400">
              {cooldown}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-amber-400">Rate limit cooldown</p>
            <p className="text-[11px] text-amber-400/60 mt-0.5">
              Send re-enables in <strong>{cooldown}s</strong>. Free tier: 15 requests/minute.
            </p>
          </div>
        </div>
      )}

      {/* Quick chips */}
      <div className="flex flex-wrap gap-2 animate-fade-up" style={{ animationDelay: '80ms' }}>
        {AI_CHIPS.map(chip => (
          <button key={chip.label} onClick={() => handleChip(chip.msg)} disabled={isDisabled}
            className={clsx(
              'text-xs px-3.5 py-1.5 rounded-full border transition-all duration-150',
              'border-white/10 text-white/40 bg-white/[0.03]',
              'hover:border-brand-500/40 hover:text-brand-400 hover:bg-brand-500/[0.07]',
              'disabled:opacity-30 disabled:cursor-not-allowed'
            )}>
            {chip.label}
          </button>
        ))}
      </div>

      {/* Chat window */}
      <div className="card flex flex-col animate-fade-up" style={{ animationDelay: '120ms', minHeight: 400 }}>
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4" style={{ maxHeight: 420 }}>
          {messages.map(msg => <Bubble key={msg.id} msg={msg} />)}
          <div ref={bottomRef} />
        </div>

        {/* Input row */}
        <div className="border-t border-white/[0.06] p-4 flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              placeholder={cooldown > 0 ? `Cooling down… ${cooldown}s` : 'Ask about your finances…'}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              disabled={isDisabled}
              className={clsx('input-base flex-1', cooldown > 0 && 'opacity-50')}
            />
            <button
              onClick={handleSend}
              disabled={isDisabled || !input.trim()}
              className={clsx(
                'flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                'flex items-center gap-2',
                isDisabled || !input.trim()
                  ? 'bg-white/[0.04] text-white/20 border border-white/[0.06] cursor-not-allowed'
                  : 'bg-brand-600 hover:bg-brand-700 text-white active:scale-95'
              )}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : cooldown > 0 ? (
                <span className="font-mono text-xs">{cooldown}s</span>
              ) : 'Send ↗'}
            </button>
          </div>
          {/* Wait hint — shows when user sends too fast */}
          {waitHint && (
            <p className="text-[11px] text-amber-400/80 flex items-center gap-1.5 animate-fade-in px-1">
              <span>⏱</span> {waitHint}
            </p>
          )}
        </div>
      </div>

      {/* Footer info */}
      <div className="card p-4 animate-fade-up" style={{ animationDelay: '160ms' }}>
        <p className="text-xs text-white/20 leading-relaxed">
          ✦ Gemini sees your{' '}
          <span className="text-white/40">{transactions.length} transaction{transactions.length !== 1 ? 's' : ''}</span>
          {' '}and{' '}
          <span className="text-white/40">{budget > 0 ? `₹${budget.toLocaleString('en-IN')} budget` : 'no budget set'}</span>.
          {' '}Free tier: 15 req/min · 1500 req/day · auto-retry enabled.
        </p>
      </div>
    </div>
  )
}
