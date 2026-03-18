/**
 * OPTIMIZATION: Zustand store with selector-based subscriptions.
 * Components subscribe only to slices they need — no unnecessary re-renders.
 * Data is persisted to localStorage automatically via the persist middleware.
 */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const useStore = create(
  persist(
    (set, get) => ({
      // ─── State ────────────────────────────────────────────────────────
      transactions: [],
      budget: 0,
      activeTab: 'dashboard',

      // ─── Actions ──────────────────────────────────────────────────────
      setActiveTab: (tab) => set({ activeTab: tab }),
      setBudget: (budget) => set({ budget }),

      addTransaction: (tx) =>
        set((state) => ({
          transactions: [{ ...tx, id: crypto.randomUUID(), createdAt: Date.now() }, ...state.transactions],
        })),

      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),

      // ─── Computed getters (memoized by Zustand) ───────────────────────
      getTotals: () => {
        const txns = get().transactions
        const income  = txns.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0)
        const expense = txns.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0)
        return { income, expense, balance: income - expense }
      },

      getMonthExpense: () => {
        const month = new Date().toISOString().slice(0, 7)
        return get().transactions
          .filter(t => t.type === 'expense' && t.date.startsWith(month))
          .reduce((a, t) => a + t.amount, 0)
      },

      getCategoryTotals: () => {
        const map = {}
        get().transactions
          .filter(t => t.type === 'expense')
          .forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount })
        return map
      },
    }),
    {
      name: 'walletai-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist these fields — don't persist UI state like activeTab
      partialize: (state) => ({
        transactions: state.transactions,
        budget: state.budget,
      }),
    }
  )
)

export default useStore
