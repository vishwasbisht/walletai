// Category definitions with icon, color, and background
export const CATEGORIES = {
  Food:          { icon: '🍔', color: '#f97316', bg: 'rgba(249,115,22,0.12)',   text: 'text-orange-400' },
  Transport:     { icon: '🚗', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',   text: 'text-blue-400' },
  Shopping:      { icon: '🛍️', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', text: 'text-violet-400' },
  Entertainment: { icon: '🎮', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',   text: 'text-amber-400' },
  Bills:         { icon: '💡', color: '#fbbf24', bg: 'rgba(251,191,36,0.12)',   text: 'text-yellow-400' },
  Health:        { icon: '💊', color: '#10b981', bg: 'rgba(16,185,129,0.12)',   text: 'text-emerald-400' },
  Education:     { icon: '📚', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',   text: 'text-blue-300' },
  Salary:        { icon: '💼', color: '#34d399', bg: 'rgba(52,211,153,0.12)',   text: 'text-green-400' },
  Freelance:     { icon: '💻', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)',   text: 'text-sky-400' },
  Investment:    { icon: '📈', color: '#818cf8', bg: 'rgba(129,140,248,0.12)', text: 'text-indigo-400' },
  Gift:          { icon: '🎁', color: '#f472b6', bg: 'rgba(244,114,182,0.12)', text: 'text-pink-400' },
  Other:         { icon: '📌', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', text: 'text-slate-400' },
}

export const EXPENSE_CATS = ['Food','Transport','Shopping','Entertainment','Bills','Health','Education','Other']
export const INCOME_CATS  = ['Salary','Freelance','Investment','Gift','Other']

// Format number as Indian currency
export const fmt = (n) =>
  '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })

// Chart colors array
export const CHART_COLORS = Object.values(CATEGORIES).map(c => c.color)

// Quick suggestion chips for AI chat
export const AI_CHIPS = [
  { label: '💡 Save more',      msg: 'Give me 3 actionable tips to save more money based on my spending.' },
  { label: '📊 Spending review', msg: 'Which categories am I overspending in? Give a detailed breakdown.' },
  { label: '🎯 Budget plan',     msg: 'Create a realistic monthly budget plan based on my income and expenses.' },
  { label: '📈 Investment tips', msg: 'Based on my balance, what simple investment options should I consider?' },
  { label: '✂️ Cut expenses',    msg: 'What are the top 3 expenses I should reduce or eliminate right now?' },
  { label: '🏆 Health score',    msg: 'Rate my financial health out of 10 with a detailed breakdown.' },
]
