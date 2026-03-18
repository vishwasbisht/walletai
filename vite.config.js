import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    // Code splitting - separate vendor chunks for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor':  ['react', 'react-dom'],
          'chart-vendor':  ['chart.js', 'react-chartjs-2'],
          'store-vendor':  ['zustand'],
          'utils-vendor':  ['date-fns', 'clsx'],
        },
      },
    },
    // Minify and compress
    minify: 'esbuild',
    sourcemap: false,
  },
})
