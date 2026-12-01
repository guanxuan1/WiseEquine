import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'EQUINE_')

  return {
    // Keep Vitest's dependency cache separate from a running development portal.
    cacheDir: mode === 'test' ? 'node_modules/.vite-test' : 'node_modules/.vite',
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: env.EQUINE_API_TARGET || 'http://127.0.0.1:8080',
          changeOrigin: true,
        },
      },
    },
  }
})
