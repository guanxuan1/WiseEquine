import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const imsOrigin = 'http://127.0.0.1:5176'
const defaultImsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../ims')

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

function installIms(imsRoot: string) {
  const viteBin = path.join(imsRoot, 'node_modules', 'vite', 'bin', 'vite.js')
  if (fs.existsSync(viteBin)) return true
  if (!fs.existsSync(path.join(imsRoot, 'package.json'))) return false
  console.warn(`[ims] 正在安装基因星图和繁育厅的依赖：${imsRoot}`)
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  const installed = spawnSync(npm, ['ci'], { cwd: imsRoot, stdio: 'inherit', shell: process.platform === 'win32' })
  return installed.status === 0 && fs.existsSync(viteBin)
}

/**
 * 递归复制目录。
 *
 * 不用 fs.cpSync：Node 22 在源路径含非 ASCII 字符（本仓库放在「马场」目录下）
 * 且递归复制子目录时会直接崩掉，退出码 0xC0000409，没有堆栈。
 * 这里逐层自己复制，路径逐个交给系统 API，避开那个缺陷。
 */
function copyTree(from: string, to: string) {
  fs.mkdirSync(to, { recursive: true })
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name)
    const target = path.join(to, entry.name)
    if (entry.isDirectory()) {
      copyTree(source, target)
      continue
    }
    if (entry.isSymbolicLink()) {
      const link = fs.readlinkSync(source)
      fs.rmSync(target, { force: true })
      fs.symlinkSync(link, target)
      continue
    }
    fs.copyFileSync(source, target)
  }
}

function equineImsBuild(imsRoot: string): Plugin {
  return {
    name: 'equine-ims-build',
    apply: 'build',
    closeBundle() {
      if (!installIms(imsRoot)) {
        console.warn('[ims] 依赖未装好，基因星图和繁育厅不会进入本次构建')
        return
      }
      const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
      const built = spawnSync(npm, ['run', 'build'], { cwd: imsRoot, stdio: 'inherit', shell: process.platform === 'win32' })
      if (built.status !== 0) {
        console.warn('[ims] 构建失败，基因星图和繁育厅不会进入本次构建')
        return
      }
      copyTree(path.join(imsRoot, 'dist'), path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'dist', 'ims'))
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
  if (!installIms(imsRoot)) {
    console.warn(`[ims] 未找到基因星图和繁育厅：${imsRoot}`)
    return
  }
  const viteBin = path.join(imsRoot, 'node_modules', 'vite', 'bin', 'vite.js')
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
    plugins: [react(), tailwindcss(), equineImsDev(imsRoot), equineImsBuild(imsRoot)],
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
