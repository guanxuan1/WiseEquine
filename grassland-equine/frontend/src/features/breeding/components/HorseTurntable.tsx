import { useEffect, useRef, useState } from 'react'

type Rgb = [number, number, number]

interface Mesh {
  pos: number[]
  nrm: number[]
  col: number[]
  idx: number[]
}

function coatRgb(coat: string): Rgb {
  if (coat.includes('黑')) return [0.16, 0.12, 0.1]
  if (coat.includes('青')) return [0.55, 0.54, 0.5]
  if (coat.includes('花')) return [0.62, 0.4, 0.24]
  if (coat.includes('栗')) return [0.52, 0.26, 0.12]
  return [0.4, 0.2, 0.1]
}

interface Ring { x: number, y: number, z: number, rx: number, ry: number }

function normalise(v: number[]) {
  const length = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / length, v[1] / length, v[2] / length]
}

function cross(a: number[], b: number[]) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

function loft(mesh: Mesh, points: Ring[], color: Rgb, shadeBelow = 0.46) {
  const seg = 22
  const base = mesh.pos.length / 3
  const frames = points.map((point, index) => {
    const prev = points[Math.max(0, index - 1)]
    const next = points[Math.min(points.length - 1, index + 1)]
    const tangent = normalise([next.x - prev.x, next.y - prev.y, next.z - prev.z])
    const helper = Math.abs(tangent[1]) > 0.86 ? [1, 0, 0] : [0, 1, 0]
    const side = normalise(cross(helper, tangent))
    const up = normalise(cross(tangent, side))
    return { point, side, up, tangent }
  })
  for (const ring of frames) {
    for (let step = 0; step < seg; step += 1) {
      const angle = (step / seg) * Math.PI * 2
      const width = Math.cos(angle) * ring.point.rx
      const height = Math.sin(angle) * ring.point.ry
      const ox = ring.side[0] * width + ring.up[0] * height
      const oy = ring.side[1] * width + ring.up[1] * height
      const oz = ring.side[2] * width + ring.up[2] * height
      const y = ring.point.y + oy
      const shade = y < shadeBelow ? 0.32 : 1
      mesh.pos.push(ring.point.x + ox, y, ring.point.z + oz)
      const length = Math.hypot(ox, oy, oz) || 1
      mesh.nrm.push(ox / length, oy / length, oz / length)
      mesh.col.push(color[0] * shade, color[1] * shade, color[2] * shade, 1)
    }
  }
  for (let index = 0; index < points.length - 1; index += 1) {
    for (let step = 0; step < seg; step += 1) {
      const a = base + index * seg + step
      const b = a + seg
      const a2 = base + index * seg + ((step + 1) % seg)
      const b2 = a2 + seg
      mesh.idx.push(a, b, a2, b, b2, a2)
    }
  }
  const cap = (ringIndex: number, outward: number) => {
    const center = mesh.pos.length / 3
    const point = points[ringIndex]
    const tangent = frames[ringIndex].tangent
    mesh.pos.push(point.x, point.y, point.z)
    mesh.nrm.push(tangent[0] * outward, tangent[1] * outward, tangent[2] * outward)
    mesh.col.push(color[0], color[1], color[2], 1)
    const start = base + ringIndex * seg
    for (let step = 0; step < seg; step += 1) {
      const a = start + step
      const b = start + ((step + 1) % seg)
      mesh.idx.push(center, outward > 0 ? a : b, outward > 0 ? b : a)
    }
  }
  cap(0, -1)
  cap(points.length - 1, 1)
}

function buildHorse(coat: string) {
  const body = coatRgb(coat)
  const dark: Rgb = [body[0] * 0.22, body[1] * 0.22, body[2] * 0.22]
  const mesh: Mesh = { pos: [], nrm: [], col: [], idx: [] }
  loft(mesh, [
    { x: 0, y: 1.24, z: -1.15, rx: 0.11, ry: 0.13 },
    { x: 0, y: 1.34, z: -0.78, rx: 0.3, ry: 0.36 },
    { x: 0, y: 1.28, z: -0.25, rx: 0.32, ry: 0.38 },
    { x: 0, y: 1.22, z: 0.22, rx: 0.3, ry: 0.36 },
    { x: 0, y: 1.26, z: 0.62, rx: 0.26, ry: 0.32 },
    { x: 0, y: 1.46, z: 0.84, rx: 0.15, ry: 0.17 },
    { x: 0, y: 1.66, z: 1.0, rx: 0.13, ry: 0.15 },
    { x: 0, y: 1.82, z: 1.14, rx: 0.15, ry: 0.16 },
    { x: 0, y: 1.76, z: 1.34, rx: 0.1, ry: 0.11 },
    { x: 0, y: 1.66, z: 1.5, rx: 0.045, ry: 0.05 },
  ], body)
  loft(mesh, [
    { x: 0, y: 1.52, z: 0.72, rx: 0.035, ry: 0.08 },
    { x: 0, y: 1.74, z: 0.92, rx: 0.03, ry: 0.09 },
    { x: 0, y: 1.96, z: 1.08, rx: 0.025, ry: 0.06 },
  ], dark, -1)
  loft(mesh, [
    { x: 0, y: 1.28, z: -1.12, rx: 0.05, ry: 0.07 },
    { x: 0, y: 0.86, z: -1.24, rx: 0.055, ry: 0.09 },
    { x: 0, y: 0.42, z: -1.2, rx: 0.04, ry: 0.06 },
    { x: 0, y: 0.12, z: -1.12, rx: 0.02, ry: 0.03 },
  ], dark, -1)
  const legs = [
    { x: -0.14, z: 0.5 },
    { x: 0.14, z: 0.5 },
    { x: -0.15, z: -0.62 },
    { x: 0.15, z: -0.62 },
  ]
  for (const leg of legs) {
    loft(mesh, [
      { x: leg.x, y: 1.2, z: leg.z, rx: 0.075, ry: 0.085 },
      { x: leg.x, y: 0.74, z: leg.z + 0.02, rx: 0.042, ry: 0.048 },
      { x: leg.x, y: 0.34, z: leg.z + 0.045, rx: 0.03, ry: 0.034 },
      { x: leg.x, y: 0.07, z: leg.z + 0.06, rx: 0.042, ry: 0.05 },
    ], body, 0.42)
  }
  const ears = [-0.06, 0.06]
  for (const x of ears) {
    loft(mesh, [
      { x, y: 1.96, z: 1.16, rx: 0.035, ry: 0.03 },
      { x: x * 1.4, y: 2.14, z: 1.12, rx: 0.02, ry: 0.018 },
    ], dark, -1)
  }
  return mesh
}

function shadowDisc() {
  const pos: number[] = []
  const alpha: number[] = []
  const idx: number[] = []
  const rings = 8
  const lon = 20
  for (let i = 0; i <= rings; i += 1) {
    const t = i / rings
    for (let j = 0; j <= lon; j += 1) {
      const u = (j / lon) * Math.PI * 2
      pos.push(Math.cos(u) * 0.72 * t, 0.02, Math.sin(u) * 1.15 * t)
      alpha.push((1 - t) * 0.38)
    }
  }
  const stride = lon + 1
  for (let i = 0; i < rings; i += 1) {
    for (let j = 0; j < lon; j += 1) {
      const a = i * stride + j
      const b = a + stride
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  return { pos, alpha, idx }
}

function multiply(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(16)
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      out[column * 4 + row] = a[row] * b[column * 4] + a[4 + row] * b[column * 4 + 1] + a[8 + row] * b[column * 4 + 2] + a[12 + row] * b[column * 4 + 3]
    }
  }
  return out
}

function perspective(fovy: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovy / 2)
  const nf = 1 / (near - far)
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ])
}

function lookAt(eye: number[], target: number[], up: number[]) {
  const zx = eye[0] - target[0]
  const zy = eye[1] - target[1]
  const zz = eye[2] - target[2]
  const zl = Math.hypot(zx, zy, zz) || 1
  const zn = [zx / zl, zy / zl, zz / zl]
  const xx = up[1] * zn[2] - up[2] * zn[1]
  const xy = up[2] * zn[0] - up[0] * zn[2]
  const xz = up[0] * zn[1] - up[1] * zn[0]
  const xl = Math.hypot(xx, xy, xz) || 1
  const xn = [xx / xl, xy / xl, xz / xl]
  const yn = [zn[1] * xn[2] - zn[2] * xn[1], zn[2] * xn[0] - zn[0] * xn[2], zn[0] * xn[1] - zn[1] * xn[0]]
  return new Float32Array([
    xn[0], yn[0], zn[0], 0,
    xn[1], yn[1], zn[1], 0,
    xn[2], yn[2], zn[2], 0,
    -(xn[0] * eye[0] + xn[1] * eye[1] + xn[2] * eye[2]),
    -(yn[0] * eye[0] + yn[1] * eye[1] + yn[2] * eye[2]),
    -(zn[0] * eye[0] + zn[1] * eye[1] + zn[2] * eye[2]),
    1,
  ])
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function program(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const vs = compile(gl, gl.VERTEX_SHADER, vertex)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment)
  if (!vs || !fs) return null
  const shader = gl.createProgram()
  if (!shader) return null
  gl.attachShader(shader, vs)
  gl.attachShader(shader, fs)
  gl.linkProgram(shader)
  if (!gl.getProgramParameter(shader, gl.LINK_STATUS)) return null
  return shader
}

const horseVertex = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec4 aCol;
uniform mat4 uMvp;
uniform mat3 uN;
varying vec3 vN;
varying vec4 vCol;
void main() {
  vN = uN * aNrm;
  vCol = aCol;
  gl_Position = uMvp * vec4(aPos, 1.0);
}`

const horseFragment = `
precision mediump float;
varying vec3 vN;
varying vec4 vCol;
void main() {
  vec3 n = normalize(vN);
  vec3 key = normalize(vec3(-0.35, 0.82, 0.45));
  float light = max(dot(n, key), 0.0);
  float fill = max(dot(n, normalize(vec3(0.5, 0.2, 0.4))), 0.0);
  float rim = pow(1.0 - max(dot(n, vec3(0.0, 0.05, 1.0)), 0.0), 2.1);
  float spec = pow(max(dot(n, normalize(key + vec3(0.0, 0.1, 1.0))), 0.0), 36.0);
  vec3 color = vCol.rgb * (0.16 + light * 0.78 + fill * 0.16);
  color += vec3(0.93, 0.98, 0.78) * rim * 0.42;
  color += vec3(1.0) * spec * 0.16;
  gl_FragColor = vec4(color, vCol.a);
}`

const shadowVertex = `
attribute vec3 aPos;
attribute float aA;
uniform mat4 uMvp;
varying float vA;
void main() {
  vA = aA;
  gl_Position = uMvp * vec4(aPos, 1.0);
}`

const shadowFragment = `
precision mediump float;
varying float vA;
void main() {
  gl_FragColor = vec4(0.0, 0.0, 0.0, vA);
}`

export function HorseTurntable({ coat, label }: { coat: string, label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const yaw = useRef(0.55)
  const pitch = useRef(-0.08)
  const drag = useRef({ x: 0, y: 0, active: false, vel: 0 })
  const touched = useRef(false)
  const [failed, setFailed] = useState(false)
  const [hint, setHint] = useState(true)
  const reduce = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false })
    if (!gl) {
      setFailed(true)
      return
    }
    const horse = program(gl, horseVertex, horseFragment)
    const shade = program(gl, shadowVertex, shadowFragment)
    if (!horse || !shade) {
      setFailed(true)
      return
    }
    const mesh = buildHorse(coat)
    const disc = shadowDisc()
    const horseBuffer = gl.createBuffer()
    const horseIndex = gl.createBuffer()
    const shadeBuffer = gl.createBuffer()
    const shadeIndex = gl.createBuffer()
    const stride = 10 * 4
    const horseData = new Float32Array(mesh.pos.length / 3 * 10)
    for (let i = 0; i < mesh.pos.length / 3; i += 1) {
      horseData.set(mesh.pos.slice(i * 3, i * 3 + 3), i * 10)
      horseData.set(mesh.nrm.slice(i * 3, i * 3 + 3), i * 10 + 3)
      horseData.set(mesh.col.slice(i * 4, i * 4 + 4), i * 10 + 6)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, horseBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, horseData, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, horseIndex)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.idx), gl.STATIC_DRAW)
    const shadeData = new Float32Array(disc.pos.length / 3 * 4)
    for (let i = 0; i < disc.alpha.length; i += 1) {
      shadeData.set(disc.pos.slice(i * 3, i * 3 + 3), i * 4)
      shadeData[i * 4 + 3] = disc.alpha[i]
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, shadeBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, shadeData, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, shadeIndex)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(disc.idx), gl.STATIC_DRAW)

    const horsePos = gl.getAttribLocation(horse, 'aPos')
    const horseNrm = gl.getAttribLocation(horse, 'aNrm')
    const horseCol = gl.getAttribLocation(horse, 'aCol')
    const horseMvp = gl.getUniformLocation(horse, 'uMvp')
    const horseN = gl.getUniformLocation(horse, 'uN')
    const shadePos = gl.getAttribLocation(shade, 'aPos')
    const shadeA = gl.getAttribLocation(shade, 'aA')
    const shadeMvp = gl.getUniformLocation(shade, 'uMvp')
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let alive = true

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.floor(canvas.clientWidth * ratio))
      const height = Math.max(1, Math.floor(canvas.clientHeight * ratio))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const draw = () => {
      if (!alive) return
      resize()
      if (!drag.current.active && !reduce.current) {
        if (!touched.current) yaw.current += 0.0025
        else if (Math.abs(drag.current.vel) > 0.0003) {
          yaw.current += drag.current.vel
          drag.current.vel *= 0.92
        }
      }
      canvas.dataset.yaw = yaw.current.toFixed(3)
      const cy = Math.cos(yaw.current)
      const sy = Math.sin(yaw.current)
      const cx = Math.cos(pitch.current)
      const sx = Math.sin(pitch.current)
      const rotation = new Float32Array([
        cy, sx * sy, -cx * sy, 0,
        0, cx, sx, 0,
        sy, -sx * cy, cx * cy, 0,
        0, 0, 0, 1,
      ])
      const pivot = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1.05, 0, 1])
      const unpivot = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -1.05, 0, 1])
      const model = multiply(pivot, multiply(rotation, unpivot))
      const view = lookAt([0.15, 1.25, 5.15], [0, 1.02, 0.15], [0, 1, 0])
      const proj = perspective(0.62, canvas.width / canvas.height, 0.1, 30)
      const mvp = multiply(proj, multiply(view, model))
      const normal = new Float32Array([
        cy, sx * sy, -cx * sy,
        0, cx, sx,
        sy, -sx * cy, cx * cy,
      ])
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      gl.disable(gl.DEPTH_TEST)
      gl.useProgram(shade)
      gl.bindBuffer(gl.ARRAY_BUFFER, shadeBuffer)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, shadeIndex)
      gl.enableVertexAttribArray(shadePos)
      gl.enableVertexAttribArray(shadeA)
      gl.vertexAttribPointer(shadePos, 3, gl.FLOAT, false, 16, 0)
      gl.vertexAttribPointer(shadeA, 1, gl.FLOAT, false, 16, 12)
      gl.uniformMatrix4fv(shadeMvp, false, mvp)
      gl.drawElements(gl.TRIANGLES, disc.idx.length, gl.UNSIGNED_SHORT, 0)
      gl.enable(gl.DEPTH_TEST)
      gl.depthFunc(gl.LEQUAL)
      gl.useProgram(horse)
      gl.bindBuffer(gl.ARRAY_BUFFER, horseBuffer)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, horseIndex)
      gl.enableVertexAttribArray(horsePos)
      gl.enableVertexAttribArray(horseNrm)
      gl.enableVertexAttribArray(horseCol)
      gl.vertexAttribPointer(horsePos, 3, gl.FLOAT, false, stride, 0)
      gl.vertexAttribPointer(horseNrm, 3, gl.FLOAT, false, stride, 12)
      gl.vertexAttribPointer(horseCol, 4, gl.FLOAT, false, stride, 24)
      gl.uniformMatrix4fv(horseMvp, false, mvp)
      gl.uniformMatrix3fv(horseN, false, normal)
      gl.drawElements(gl.TRIANGLES, mesh.idx.length, gl.UNSIGNED_SHORT, 0)
    }
    const loop = () => {
      draw()
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      gl.deleteProgram(horse)
      gl.deleteProgram(shade)
      gl.deleteBuffer(horseBuffer)
      gl.deleteBuffer(horseIndex)
      gl.deleteBuffer(shadeBuffer)
      gl.deleteBuffer(shadeIndex)
    }
  }, [coat])

  const turn = (dx: number, dy: number) => {
    touched.current = true
    setHint(false)
    yaw.current += dx
    pitch.current = Math.min(0.55, Math.max(-0.5, pitch.current + dy))
  }

  return <div
    className="breed-turn"
    tabIndex={0}
    role="group"
    aria-label={`${label}的演示全身模型。按住拖动，或用方向键旋转。不是这匹马的实拍。`}
    onPointerDown={event => {
      if (event.button !== 0) return
      try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* 某些环境不提供指针捕获 */ }
      drag.current = { x: event.clientX, y: event.clientY, active: true, vel: 0 }
      touched.current = true
      setHint(false)
    }}
    onPointerMove={event => {
      if (!drag.current.active) return
      const dx = event.clientX - drag.current.x
      const dy = event.clientY - drag.current.y
      drag.current.x = event.clientX
      drag.current.y = event.clientY
      drag.current.vel = Math.max(-0.06, Math.min(0.06, dx * 0.012))
      turn(dx * 0.012, dy * 0.006)
    }}
    onPointerUp={() => { drag.current.active = false }}
    onPointerCancel={() => { drag.current.active = false }}
    onKeyDown={event => {
      const step = event.shiftKey ? 0.18 : 0.08
      if (event.key === 'ArrowLeft') turn(-step, 0)
      else if (event.key === 'ArrowRight') turn(step, 0)
      else if (event.key === 'ArrowUp') turn(0, -step)
      else if (event.key === 'ArrowDown') turn(0, step)
      else return
      event.preventDefault()
    }}
  >
    {failed ? <p>当前浏览器无法显示立体模型。</p> : <canvas ref={canvasRef} aria-hidden="true" />}
    {hint && !failed ? <p className="breed-turn__hint">拖动旋转</p> : null}
  </div>
}
