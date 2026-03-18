/**
 * useAI hook — Google Gemini Free API (gemini-2.0-flash)
 *
 * KEY FIXES:
 * - Removed systemInstruction (not supported in v1 stable API)
 * - System context is now prepended to the first user message — works on all versions
 * - API stays on v1beta but with correct request body structure
 * - Client-side 6s throttle prevents hitting 15 req/min free tier cap
 */
import { useState, useRef, useCallback, useEffect } from 'react'

const API_KEY    = import.meta.env.VITE_GEMINI_API_KEY
const MODEL      = 'gemini-2.0-flash'
const GEMINI_URL = (key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`

const MIN_GAP_MS  = 6000  // 6s between sends = max 10/min (under free 15/min cap)
const MAX_RETRIES = 2
const MAX_HISTORY = 4     // keep last 4 messages to reduce token usage

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(id)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

// Build financial context string to inject into first message
function buildContext(transactions, budget) {
  const income  = transactions.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0)
  const expense = transactions.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0)
  const catMap  = {}
  transactions.filter(t => t.type === 'expense').forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount
  })
  const thisMonth = new Date().toISOString().slice(0, 7)
  const monthExp  = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(thisMonth))
    .reduce((a, t) => a + t.amount, 0)

  return `[SYSTEM: You are a friendly expert personal finance advisor for an Indian user.
Financial data: income=Rs.${income.toLocaleString('en-IN')}, expenses=Rs.${expense.toLocaleString('en-IN')}, balance=Rs.${(income - expense).toLocaleString('en-IN')}, budget=${budget ? 'Rs.' + budget.toLocaleString('en-IN') : 'not set'}, this_month=Rs.${monthExp.toLocaleString('en-IN')}, by_category=${JSON.stringify(catMap)}, recent_transactions=${JSON.stringify(transactions.slice(0, 5).map(t => ({ type: t.type, amt: t.amount, cat: t.category, date: t.date })))}
Rules: Use real numbers from above. Max 150 words. Bullet points for lists. Indian context (SIP, FD, PPF, RD). Warm encouraging tone.]

USER QUESTION: `
}

// Convert messages to Gemini format
// System context is injected into the very first user message
function toGeminiContents(messages, newText, transactions, budget) {
  const history = messages
    .filter(m => !m.loading && m.content && m.id !== 'welcome')
    .slice(-MAX_HISTORY)

  const contents = []

  if (history.length === 0) {
    // First ever message — inject system context
    contents.push({
      role: 'user',
      parts: [{ text: buildContext(transactions, budget) + newText }],
    })
  } else {
    // Subsequent messages — inject context in first history message
    history.forEach((m, i) => {
      const role = m.role === 'assistant' ? 'model' : 'user'
      let text = m.content
      if (i === 0 && role === 'user') {
        text = buildContext(transactions, budget) + text
      }
      contents.push({ role, parts: [{ text }] })
    })
    contents.push({ role: 'user', parts: [{ text: newText }] })
  }

  return contents
}

async function fetchWithRetry(url, body, signal, onRetry) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    let res
    try {
      res = await fetch(url, {
        method: 'POST', signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    } catch (err) {
      if (err.name === 'AbortError') throw err
      if (attempt >= MAX_RETRIES) throw new Error(`Network error: ${err.message}`)
      const waitMs = 8000 * (attempt + 1)
      onRetry?.(attempt + 1, Math.ceil(waitMs / 1000))
      await sleep(waitMs, signal)
      continue
    }

    if (res.status === 429) {
      if (attempt >= MAX_RETRIES) throw new Error('RATE_LIMIT_EXCEEDED')
      const retryAfter = res.headers.get('Retry-After')
      const waitMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : 10000 * (attempt + 1)
      onRetry?.(attempt + 1, Math.ceil(waitMs / 1000))
      await sleep(waitMs, signal)
      continue
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      const msg = errData?.error?.message || `HTTP ${res.status}`
      if (res.status === 403) throw new Error(`API key invalid or quota exhausted.\nCheck: aistudio.google.com`)
      throw new Error(msg)
    }

    return res.json()
  }
}

// ── Main hook ─────────────────────────────────────────────────────────────────
export function useAI(transactions, budget) {
  const [messages,  setMessages]  = useState([{
    id: 'welcome', role: 'assistant',
    content: `Hi! I'm your AI financial advisor powered by Gemini ✦\n\nI can see your live transaction data. Ask me anything or tap a suggestion below!`,
  }])
  const [loading,   setLoading]   = useState(false)
  const [cooldown,  setCooldown]  = useState(0)
  const [waitHint,  setWaitHint]  = useState('')

  const abortRef      = useRef(null)
  const lastSentRef   = useRef(0)
  const cooldownTimer = useRef(null)
  const waitHintTimer = useRef(null)

  const startCooldown = useCallback((seconds) => {
    setCooldown(seconds)
    if (cooldownTimer.current) clearInterval(cooldownTimer.current)
    cooldownTimer.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) { clearInterval(cooldownTimer.current); return 0 }
        return prev - 1
      })
    }, 1000)
  }, [])

  useEffect(() => () => {
    if (cooldownTimer.current) clearInterval(cooldownTimer.current)
    if (waitHintTimer.current) clearTimeout(waitHintTimer.current)
  }, [])

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || loading || cooldown > 0) return

    // Client-side rate limiter
    const elapsed = Date.now() - lastSentRef.current
    if (elapsed < MIN_GAP_MS) {
      const waitSec = Math.ceil((MIN_GAP_MS - elapsed) / 1000)
      setWaitHint(`Please wait ${waitSec}s before sending again`)
      if (waitHintTimer.current) clearTimeout(waitHintTimer.current)
      waitHintTimer.current = setTimeout(() => setWaitHint(''), MIN_GAP_MS - elapsed)
      return
    }

    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()
    lastSentRef.current = Date.now()

    const userMsg   = { id: Date.now(),     role: 'user',      content: text }
    const loadingId =   Date.now() + 1

    setMessages(prev => [...prev, userMsg, {
      id: loadingId, role: 'assistant', content: '', loading: true, retryInfo: null,
    }])
    setWaitHint('')
    setLoading(true)

    if (!API_KEY || API_KEY === 'your_gemini_api_key_here') {
      setMessages(prev => prev.map(m => m.id === loadingId ? {
        ...m, loading: false,
        content: `API key not set.\n\n1. Open .env\n2. Add: VITE_GEMINI_API_KEY=your_key\n3. Get free key: https://aistudio.google.com/apikey\n4. Restart: npm run dev`,
      } : m))
      setLoading(false)
      return
    }

    try {
      const requestBody = {
        contents: toGeminiContents(messages, text, transactions, budget),
        generationConfig: {
          maxOutputTokens: 512,
          temperature: 0.7,
          topP: 0.85,
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH',       threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
        ],
      }

      const onRetry = (attempt, waitSec) => {
        setMessages(prev => prev.map(m => m.id === loadingId
          ? { ...m, retryInfo: `Rate limited — retrying in ${waitSec}s (${attempt}/${MAX_RETRIES})…` }
          : m))
        startCooldown(waitSec)
      }

      const data  = await fetchWithRetry(GEMINI_URL(API_KEY), requestBody, abortRef.current.signal, onRetry)
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response. Please try again.'

      if (data?.candidates?.[0]?.finishReason === 'SAFETY')
        throw new Error('Blocked by safety filters. Please rephrase.')

      setMessages(prev => prev.map(m =>
        m.id === loadingId ? { ...m, loading: false, retryInfo: null, content: reply } : m
      ))

    } catch (err) {
      if (err.name === 'AbortError') return

      let msg = err.message
      if (err.message === 'RATE_LIMIT_EXCEEDED') {
        startCooldown(60)
        msg = `Rate limit reached. 60s cooldown started — send re-enables automatically.\n\nTip: The app enforces 6s between messages to stay under the 15 req/min free limit.`
      }

      setMessages(prev => prev.map(m =>
        m.id === loadingId ? { ...m, loading: false, retryInfo: null, content: `Error: ${msg}` } : m
      ))
    } finally {
      setLoading(false)
    }
  }, [messages, loading, cooldown, transactions, budget, startCooldown])

  const clearChat = useCallback(() => {
    setMessages([{
      id: 'welcome', role: 'assistant',
      content: `Chat cleared! Ask me anything about your finances.`,
    }])
  }, [])

  return { messages, loading, cooldown, waitHint, sendMessage, clearChat }
}
