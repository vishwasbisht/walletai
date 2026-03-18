# 💰 WalletAI — Expense Tracker with AI Advisor

A production-grade expense tracker built with **Vite + React + Tailwind CSS**, powered by **Claude AI**.

---

## 🚀 Setup (3 Steps)

### 1. Install dependencies
```bash
npm install
```

### 2. ⚠️ Add your Google Gemini API Key (FREE — no credit card!)

Open `.env` and replace the placeholder:
```
VITE_GEMINI_API_KEY=AIzaSy_your_key_here
```
👉 Get your **free** key at: **https://aistudio.google.com/apikey**
- Click **"Create API Key"** → Copy → Paste above
- Free tier: **15 requests/min · 1500 requests/day** — more than enough!

> The app fully works without a key — only the AI Advisor tab requires it.

### 3. Start development server
```bash
npm run dev
```
Opens at → **http://localhost:5173**

### Build for production
```bash
npm run build
npm run preview
```

---

## ✨ Features

| Feature | Details |
|---|---|
| **Dashboard** | Animated stat cards, budget bar, 6-month bar chart, category bars |
| **Add Transaction** | Validated form, income/expense toggle, categories, notes |
| **Transactions** | Debounced search, multi-filter, sort by date/amount/name |
| **Charts** | Bar, Doughnut, Line, Daily Spend — all with Chart.js |
| **AI Advisor** | Multi-turn Claude chat with live financial context |
| **Budget Tracker** | Monthly budget with animated progress bar |
| **Persistent Data** | Zustand + localStorage — data survives page refresh |
| **Responsive** | Full mobile layout with bottom nav |
| **Dark Theme** | Polished dark UI with CSS custom properties |

---

## 🧠 Optimization Concepts Used

| Concept | Where | Why |
|---|---|---|
| `React.lazy()` + `Suspense` | `App.jsx` | Code splitting — pages load on demand, not upfront |
| `useMemo` | All pages | Derived data (totals, chart datasets) recomputes only when transactions change |
| `useCallback` | Forms, AI hook | Stable function references — prevents child re-renders |
| `React.memo()` | StatCard, TxItem, Sidebar, Bubble | Component-level memoization — skips re-render if props unchanged |
| `useDebounce` | Transactions page | Delays filtering until user stops typing (250ms) |
| Zustand selectors | All pages | Each component subscribes only to the slice it needs |
| `useAnimatedNumber` | StatCard | `requestAnimationFrame` with cleanup on unmount — no memory leaks |
| `AbortController` | useAI hook | Cancels fetch on component unmount — no stale state updates |
| Zustand `partialize` | store | Only serializes needed fields to localStorage |
| Vite `manualChunks` | vite.config.js | Vendor splitting — react/chart.js cached separately |
| Chart.js registration | ChartConfig.js | Registers once globally, not in every chart component |
| CSS animations | Tailwind keyframes | Pure CSS entrance animations — zero JS animation overhead |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── charts/
│   │   └── ChartConfig.js     ← Chart.js global registration + shared options
│   ├── layout/
│   │   └── Sidebar.jsx        ← Desktop sidebar + mobile bottom nav (memo)
│   └── ui/
│       ├── StatCard.jsx        ← Animated metric card (memo + useAnimatedNumber)
│       └── TxItem.jsx          ← Transaction row with hover-reveal delete (memo)
├── hooks/
│   ├── useAI.js               ← Gemini API + conversation history + AbortController
│   ├── useAnimatedNumber.js   ← RAF-based counter animation
│   └── useDebounce.js         ← Delays value updates
├── pages/
│   ├── Dashboard.jsx          ← Overview with charts and recent transactions
│   ├── AddEntry.jsx           ← Transaction form with validation
│   ├── Transactions.jsx       ← Filtered/sorted transaction list
│   ├── Charts.jsx             ← All Chart.js visualizations
│   └── AIAdvisor.jsx          ← Claude chatbot UI
├── store/
│   └── useStore.js            ← Zustand global state + localStorage persistence
├── utils/
│   └── constants.js           ← Categories, colors, formatters
├── App.jsx                    ← Root — lazy loading, routing, layout
├── main.jsx                   ← Entry point
└── index.css                  ← Tailwind directives + component classes
```

---

## 📚 React Concepts You're Practicing

- `useState` — local form state, search input, UI toggles
- `useEffect` — scroll-to-bottom, animated number side effects
- `useMemo` — derived data (chart datasets, filtered lists, totals)
- `useCallback` — stable event handlers passed as props
- `useRef` — DOM access (scroll, input focus), mutable values (abort controller, previous value)
- Custom hooks — `useAI`, `useAnimatedNumber`, `useDebounce`
- `React.memo()` — prevent unnecessary re-renders
- `React.lazy()` + `Suspense` — code splitting
- `key` prop — controlled component resets + animation re-triggers
- Zustand — global state outside React (replaces prop drilling + Context)
- `AbortController` — async cleanup pattern
