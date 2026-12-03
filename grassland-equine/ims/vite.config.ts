import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'

function logicalUrl(url: string) {
  return url.startsWith('/ims/') ? url.slice(4) : url
}

function mediaExtFallback(): Plugin {
  const pub = path.resolve(__dirname, 'public')
  const trySvg = (url: string, res: { setHeader: (k: string, v: string) => void; writeHead?: (n: number) => void } & NodeJS.WritableStream) => {
    const abs = path.join(pub, (url.split('?')[0] ?? '').replace(/\\/g, '/'))
    if (fs.existsSync(abs)) return false
    const svg = abs.replace(/\.(png|jpe?g|webp)$/i, '.svg')
    if (!fs.existsSync(svg)) return false
    res.setHeader('Content-Type', 'image/svg+xml')
    res.setHeader('Cache-Control', 'public, max-age=86400')
    fs.createReadStream(svg).pipe(res)
    return true
  }
  return {
    name: 'media-ext-fallback',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = logicalUrl(req.url ?? '')
        if (!url.startsWith('/media/')) return next()
        if (trySvg(url, res)) return
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = logicalUrl(req.url ?? '')
        if (!url.startsWith('/media/')) return next()
        if (trySvg(url, res)) return
        next()
      })
    },
  }
}

function mountBaseShim(): Plugin {
  const shim = fs.readFileSync(path.resolve(__dirname, 'ims-base-shim.js'), 'utf8')
  return {
    name: 'ims-base-shim',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace('href="/favicon.svg"', 'href="/ims/favicon.svg"')
          .replace('<head>', `<head>\n    <script>\n${shim}\n    </script>`)
      },
    },
  }
}

function redirectUnprefixedRoot(): Plugin {
  const redirect = (req: { url?: string }, res: { statusCode: number, setHeader: (name: string, value: string) => void, end: () => void }, next: () => void) => {
    const url = req.url ?? ''
    if (url !== '/' && url !== '/index.html') return next()
    res.statusCode = 302
    res.setHeader('Location', '/ims/')
    res.end()
  }
  return {
    name: 'ims-root-redirect',
    configureServer(server) {
      server.middlewares.use(redirect)
    },
    configurePreviewServer(server) {
      server.middlewares.use(redirect)
    },
  }
}

export default defineConfig({
  base: '/ims/',
  plugins: [react(), tailwindcss(), mountBaseShim(), redirectUnprefixedRoot(), mediaExtFallback()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        system: path.resolve(__dirname, 'system/index.html'),
        command: path.resolve(__dirname, 'command/index.html'),
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5176,
    strictPort: true,
    open: false,
  },
})
