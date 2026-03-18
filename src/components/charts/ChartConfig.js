
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  BarElement, ArcElement,
  PointElement, LineElement,
  Tooltip, Legend, Filler,
} from 'chart.js'

ChartJS.register(
  CategoryScale, LinearScale,
  BarElement, ArcElement,
  PointElement, LineElement,
  Tooltip, Legend, Filler
)

export const TOOLTIP_OPTS = {
  backgroundColor: '#0f1117',
  borderColor: 'rgba(255,255,255,0.08)',
  borderWidth: 1,
  titleColor: '#f1f5f9',
  bodyColor: '#94a3b8',
  padding: 12,
  cornerRadius: 10,
  callbacks: {
    label: (ctx) => ' ₹' + Math.round(ctx.parsed.y ?? ctx.parsed).toLocaleString('en-IN'),
  },
}

export const GRID_COLOR  = 'rgba(255,255,255,0.04)'
export const TICK_COLOR  = '#475569'
export const TICK_FONT   = { size: 11, family: 'JetBrains Mono' }
export const TICK_Y_CB   = (v) => '₹' + (Math.abs(v) >= 1000 ? (v / 1000).toFixed(0) + 'k' : v)
