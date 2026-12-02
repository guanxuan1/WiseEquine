import { spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const imsOrigin = 'http://127.0.0.1:5176'
const defaultImsRoot = 'E:\\马种\\内蒙马业智能管理服务系统-前台演示版\\内蒙马业智能管理服务系统-前台演示版'

const imsProcess = globalThis as typeof globalThis & {
  __equineImsChild?: ChildProcess
  __equineImsExitHook?: boolean
}

function portOpen(port: number) {
  return new Promise<boolean>((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port })
    const finish = (open: boolean) => {
      socket.removeAllListeners()
      socket.destroy()
      resolve(open)
    }
    socket.once('connect', () => finish(true))
    socket.once('error', () => finish(false))
  })
}

function waitForPort(port: number, timeoutMs: number) {
  const started = Date.now()
  return new Promise<void>((resolve, reject) => {
    const tick = () => {
      void portOpen(port).then(open => {
        if (open) {
          resolve()
          return
        }
        if (Date.now() - started > timeoutMs) {
          reject(new Error(`127.0.0.1:${port} 在 ${timeoutMs}ms 内没有开始监听`))
          return
        }
        setTimeout(tick, 300)
      })
    }
    tick()
  })
}

function equineImsDev(imsRoot: string): Plugin {
  return {
    name: 'equine-ims-dev',
    async configureServer() {
      await ensureIms(imsRoot)
    },
    async configurePreviewServer() {
      await ensureIms(imsRoot)
    },
  }
}

async function ensureIms(imsRoot: string) {
  if (!imsProcess.__equineImsExitHook) {
    imsProcess.__equineImsExitHook = true
    process.once('exit', () => {
      if (imsProcess.__equineImsChild && !imsProcess.__equineImsChild.killed) imsProcess.__equineImsChild.kill()
    })
  }
  if (await portOpen(5176)) return
  const viteBin = path.join(imsRoot, 'node_modules', 'vite', 'bin', 'vite.js')
  if (!fs.existsSync(viteBin)) {
    console.warn(`[ims] 未找到演示系统，血统谱系暂时打不开：${imsRoot}`)
    return
  }
  const child = spawn(process.execPath, [viteBin], {
    cwd: imsRoot,
    stdio: 'inherit',
    env: process.env,
  })
  imsProcess.__equineImsChild = child
  child.once('error', error => {
    console.warn(`[ims] 启动失败：${error.message}`)
  })
  try {
    await waitForPort(5176, 40000)
  } catch (error) {
    console.warn(`[ims] ${error instanceof Error ? error.message : '演示系统未就绪'}`)
  }
}

const imsProxy = {
  '/ims': {
    target: imsOrigin,
    changeOrigin: true,
    ws: true,
  },
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'EQUINE_')
  const imsRoot = process.env.EQUINE_IMS_ROOT || env.EQUINE_IMS_ROOT || defaultImsRoot

  return {
    cacheDir: mode === 'test' ? 'node_modules/.vite-test' : 'node_modules/.vite',
    plugins: [react(), tailwindcss(), equineImsDev(imsRoot)],
    server: {
      proxy: {
        '/api': {
          target: env.EQUINE_API_TARGET || 'http://127.0.0.1:8080',
          changeOrigin: true,
        },
        ...imsProxy,
      },
    },
    preview: {
      proxy: imsProxy,
    },
  }
})
