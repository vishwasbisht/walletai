/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:    ['"Plus Jakarta Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
        display: ['"Cabinet Grotesk"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        surface: {
          50:  '#f8faff',
          100: '#f0f4ff',
          800: '#0f1117',
          900: '#080a10',
          950: '#04060c',
        },
        ink: {
          DEFAULT: '#0f1117',
          muted:   '#6b7280',
          subtle:  '#9ca3af',
          ghost:   '#d1d5db',
        },
        brand: {
          50:  '#eff6ff',
          100: '#dbeafe',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        success: { 400: '#34d399', 500: '#10b981', 600: '#059669' },
        danger:  { 400: '#f87171', 500: '#ef4444', 600: '#dc2626' },
        warn:    { 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
        violet:  { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed' },
      },
      animation: {
        'fade-up':    'fadeUp 0.4s ease both',
        'fade-in':    'fadeIn 0.3s ease both',
        'slide-in':   'slideIn 0.35s ease both',
        'slide-left': 'slideLeft 0.3s ease both',
        'pulse-slow': 'pulse 2.5s ease-in-out infinite',
        'count-up':   'countUp 0.5s ease both',
        'shimmer':    'shimmer 1.8s linear infinite',
        'bounce-in':  'bounceIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
      },
      keyframes: {
        fadeUp:    { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:    { from: { opacity: 0 },                                 to: { opacity: 1 } },
        slideIn:   { from: { opacity: 0, transform: 'translateX(16px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        slideLeft: { from: { opacity: 0, transform: 'translateX(-16px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        countUp:   { from: { opacity: 0, transform: 'translateY(8px)' },  to: { opacity: 1, transform: 'translateY(0)' } },
        bounceIn:  { from: { opacity: 0, transform: 'scale(0.85)' },       to: { opacity: 1, transform: 'scale(1)' } },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition:  '200% center' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'shimmer-gradient': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)',
      },
      boxShadow: {
        'card':       '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
        'card-hover': '0 4px 20px rgba(0,0,0,0.15), 0 2px 8px rgba(0,0,0,0.1)',
        'glow-blue':  '0 0 30px rgba(59,130,246,0.2)',
        'glow-green': '0 0 30px rgba(16,185,129,0.2)',
        'inner-sm':   'inset 0 1px 2px rgba(0,0,0,0.06)',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
