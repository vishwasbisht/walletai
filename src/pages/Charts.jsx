import './../components/charts/ChartConfig.js'
/**
 * OPTIMIZATION:
 * - All chart datasets computed via useMemo — recalculate only when transactions change
 * - Chart.js registered once in ChartConfig.js, not here
 * - memo() on each chart card to prevent sibling re-renders
 */
import React, { useMemo, memo } from 'react'
import { Bar, Doughnut, Line } from 'react-chartjs-2'

import useStore from '../store/useStore'
import { CATEGORIES, CHART_COLORS } from '../utils/constants'
import { TOOLTIP_OPTS, GRID_COLOR, TICK_COLOR, TICK_FONT, TICK_Y_CB } from '../components/charts/ChartConfig'

// ── Reusable chart wrapper ───────────────────────────────────────────────────
const ChartCard = memo(function ChartCard({ title, subtitle, children, delay = 0 }) {
  return (
    <div className="card p-5 animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="mb-4">
        <p className="text-xs font-medium text-white/40 uppercase tracking-widest">{title}</p>
        {subtitle && <p className="text-[11px] text-white/20 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
})

export default function Charts() {
  const transactions = useStore(s => s.transactions)

  const months = useMemo(() => {
    const arr = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i)
      arr.push(d.toISOString().slice(0, 7))
    }
    return arr
  }, [])

  const monthLabels = months.map(m =>
    new Date(m + '-01').toLocaleString('default', { month: 'short' })
  )

  // OPTIMIZATION: all derived data in one useMemo pass
  const { incomeByMonth, expenseByMonth, savingsByMonth, catLabels, catData, catColors, last14, dailySpend } = useMemo(() => {
    const incomeByMonth  = months.map(m => transactions.filter(t => t.type === 'income'  && t.date.startsWith(m)).reduce((a, t) => a + t.amount, 0))
    const expenseByMonth = months.map(m => transactions.filter(t => t.type === 'expense' && t.date.startsWith(m)).reduce((a, t) => a + t.amount, 0))
    const savingsByMonth = months.map((_, i) => incomeByMonth[i] - expenseByMonth[i])

    const catMap = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount
    })
    const catLabels = Object.keys(catMap)
    const catData   = catLabels.map(c => catMap[c])
    const catColors = catLabels.map(c => (CATEGORIES[c] || CATEGORIES.Other).color)

    const last14 = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      last14.push(d.toISOString().split('T')[0])
    }
    const dailySpend = last14.map(d =>
      transactions.filter(t => t.type === 'expense' && t.date === d).reduce((a, t) => a + t.amount, 0)
    )

    return { incomeByMonth, expenseByMonth, savingsByMonth, catLabels, catData, catColors, last14, dailySpend }
  }, [transactions, months])

  const baseScale = {
    x: { grid: { color: GRID_COLOR }, ticks: { color: TICK_COLOR, font: TICK_FONT } },
    y: { grid: { color: GRID_COLOR }, ticks: { color: TICK_COLOR, font: TICK_FONT, callback: TICK_Y_CB } },
  }

  const noData = transactions.length === 0

  return (
    <div className="flex flex-col gap-5">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-semibold text-white">Charts</h1>
        <p className="text-sm text-white/30 mt-0.5">Visualize your financial patterns</p>
      </div>

      {noData && (
        <div className="card p-12 text-center text-white/20 animate-fade-up">
          <span className="text-5xl block mb-3">📊</span>
          <p className="text-sm">Add transactions to see your charts</p>
        </div>
      )}

      {/* Bar: income vs expenses */}
      <ChartCard title="Income vs Expenses" subtitle="Last 6 months" delay={60}>
        <div className="flex gap-4 mb-4 text-xs text-white/30">
          {[['Income', '#34d399'], ['Expenses', '#f87171']].map(([l, c]) => (
            <span key={l} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: c }} />{l}
            </span>
          ))}
        </div>
        <div className="h-52">
          <Bar
            data={{
              labels: monthLabels,
              datasets: [
                { label: 'Income',   data: incomeByMonth,  backgroundColor: 'rgba(52,211,153,0.8)',  borderRadius: 5, borderSkipped: false },
                { label: 'Expenses', data: expenseByMonth, backgroundColor: 'rgba(248,113,113,0.8)', borderRadius: 5, borderSkipped: false },
              ],
            }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: TOOLTIP_OPTS }, scales: baseScale }}
          />
        </div>
      </ChartCard>

      {/* Grid: doughnut + savings line */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Expense Breakdown" subtitle="By category" delay={100}>
          <div className="h-52 flex items-center justify-center">
            {catLabels.length > 0 ? (
              <Doughnut
                data={{
                  labels: catLabels,
                  datasets: [{ data: catData, backgroundColor: catColors, borderColor: '#0f1117', borderWidth: 3, hoverOffset: 8 }],
                }}
                options={{
                  responsive: true, maintainAspectRatio: false, cutout: '62%',
                  plugins: {
                    legend: { display: false },
                    tooltip: { ...TOOLTIP_OPTS, callbacks: { label: ctx => ` ${ctx.label}: ₹${ctx.parsed.toLocaleString('en-IN')}` } },
                  },
                }}
              />
            ) : (
              <p className="text-white/20 text-sm">No expense data</p>
            )}
          </div>
          {catLabels.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4">
              {catLabels.map((c, i) => (
                <span key={c} className="flex items-center gap-1.5 text-xs text-white/30">
                  <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: catColors[i] }} />{c}
                </span>
              ))}
            </div>
          )}
        </ChartCard>

        <ChartCard title="Monthly Savings" subtitle="Income minus expenses" delay={140}>
          <div className="h-52">
            <Line
              data={{
                labels: monthLabels,
                datasets: [{
                  data: savingsByMonth,
                  borderColor: '#60a5fa', backgroundColor: 'rgba(96,165,250,0.08)',
                  fill: true, tension: 0.4, pointRadius: 5,
                  pointBackgroundColor: savingsByMonth.map(v => v >= 0 ? '#60a5fa' : '#f87171'),
                  pointBorderColor: '#0f1117', pointBorderWidth: 2,
                }],
              }}
              options={{
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false }, tooltip: TOOLTIP_OPTS },
                scales: baseScale,
              }}
            />
          </div>
        </ChartCard>
      </div>

      {/* Line: daily spend */}
      <ChartCard title="Daily Spending" subtitle="Last 14 days" delay={180}>
        <div className="h-44">
          <Line
            data={{
              labels: last14.map(d => d.slice(5)),
              datasets: [{
                data: dailySpend,
                borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.08)',
                fill: true, tension: 0.4, pointRadius: 4,
                pointBackgroundColor: '#f59e0b', pointBorderColor: '#0f1117', pointBorderWidth: 2,
              }],
            }}
            options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { display: false }, tooltip: TOOLTIP_OPTS },
              scales: {
                ...baseScale,
                x: { ...baseScale.x, ticks: { ...baseScale.x.ticks, maxRotation: 45 } },
              },
            }}
          />
        </div>
      </ChartCard>
    </div>
  )
}
