import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  cacheDir: mode === 'test' ? 'node_modules/.vite-test' : 'node_modules/.vite',
  plugins: [react(), tailwindcss()],
}))
