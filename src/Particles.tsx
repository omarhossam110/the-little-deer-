import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

export type ParticlesHandle = { burst: (x: number, y: number, n?: number, colors?: string[]) => void }

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; ph: number; sp: number; c: number; burst: boolean }

const sprites = new Map<string, HTMLCanvasElement>()
function full(c: string) {
  return /^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).split('').map((x) => x + x).join('') : c
}
function sprite(raw: string) {
  const color = full(raw)
  let s = sprites.get(color)
  if (!s) {
    s = document.createElement('canvas')
    s.width = s.height = 64
    const g = s.getContext('2d')!
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    gr.addColorStop(0, '#ffffff')
    gr.addColorStop(0.18, color)
    gr.addColorStop(0.5, color + '55')
    gr.addColorStop(1, color + '00')
    g.fillStyle = gr
    g.fillRect(0, 0, 64, 64)
    sprites.set(color, s)
  }
  return s
}

type Props = {
  colors?: string[]
  count?: number
  paused?: boolean
  speed?: number
  size?: number
  className?: string
  mode?: 'fireflies' | 'dust'
}

export const Particles = forwardRef<ParticlesHandle, Props>(function Particles(
  { colors = ['#ffe9a8', '#ffd27a'], count = 40, paused = false, speed = 1, size = 1, className, mode = 'fireflies' },
  ref,
) {
  const cv = useRef<HTMLCanvasElement>(null)
  const list = useRef<P[]>([])
  const cfg = useRef({ colors, count, paused, speed, size, mode })
  cfg.current = { colors, count, paused, speed, size, mode }
  const dims = useRef({ w: 0, h: 0, dpr: 1 })

  useImperativeHandle(ref, () => ({
    burst(cx, cy, n = 40, cols) {
      const rc = cv.current?.getBoundingClientRect()
      const x = cx - (rc?.left ?? 0), y = cy - (rc?.top ?? 0)
      const cs = cols && cols.length ? cols : cfg.current.colors
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2
        const v = 40 + Math.random() * 260
        list.current.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0, max: 0.9 + Math.random() * 1.4,
          size: 3 + Math.random() * 7, ph: Math.random() * 6, sp: 6 + Math.random() * 6,
          c: Math.floor(Math.random() * cs.length), burst: true,
        })
      }
      burstColors.current = cs
    },
  }))
  const burstColors = useRef<string[]>(colors)

  useEffect(() => {
    const canvas = cv.current!
    const g = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      dims.current = { w: r.width, h: r.height, dpr }
      canvas.width = Math.max(1, Math.floor(r.width * dpr))
      canvas.height = Math.max(1, Math.floor(r.height * dpr))
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const spawn = (): P => {
      const { w, h } = dims.current
      const dust = cfg.current.mode === 'dust'
      return {
        x: Math.random() * w, y: dust ? Math.random() * h : h * (0.25 + Math.random() * 0.75),
        vx: (Math.random() - 0.5) * 14, vy: dust ? -2 - Math.random() * 6 : (Math.random() - 0.5) * 10,
        life: 0, max: 1e9, size: (dust ? 2 : 3) + Math.random() * (dust ? 3 : 5),
        ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.4, c: Math.floor(Math.random() * 8), burst: false,
      }
    }

    let last = performance.now()
    let raf = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const c = cfg.current
      if (c.paused || document.hidden) return
      const { w, h, dpr } = dims.current
      const target = Math.round(c.count * (reduce ? 0.35 : 1))
      const amb = list.current.filter((p) => !p.burst).length
      if (amb < target) for (let i = 0; i < Math.min(2, target - amb); i++) list.current.push(spawn())
      else if (amb > target) {
        const idx = list.current.findIndex((p) => !p.burst)
        if (idx >= 0) list.current.splice(idx, 1)
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, h)
      g.globalCompositeOperation = 'lighter'
      const arr = list.current
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i]
        p.life += dt
        const tt = now / 1000
        let a: number
        if (p.burst) {
          p.vx *= 1 - dt * 1.6; p.vy = p.vy * (1 - dt * 1.6) + 40 * dt
          if (p.life > p.max) { arr.splice(i, 1); continue }
          a = Math.pow(1 - p.life / p.max, 1.4) * (0.6 + 0.4 * Math.sin(p.ph + tt * p.sp))
        } else {
          p.vx += Math.sin(tt * p.sp + p.ph) * 10 * dt
          p.vy += Math.cos(tt * p.sp * 0.8 + p.ph) * 8 * dt
          p.vx = Math.max(-26, Math.min(26, p.vx)); p.vy = Math.max(-22, Math.min(22, p.vy))
          if (p.x < -20) p.x = w + 10; if (p.x > w + 20) p.x = -10
          if (p.y < -20) p.y = h + 10; if (p.y > h + 20) p.y = -10
          a = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(tt * p.sp + p.ph), 2)
        }
        p.x += p.vx * dt * c.speed
        p.y += p.vy * dt * c.speed
        const cols = p.burst ? burstColors.current : c.colors
        const s = sprite(cols[p.c % cols.length])
        const sz = p.size * c.size * (p.burst ? 1 : 1) * 2.4
        g.globalAlpha = Math.max(0, Math.min(1, a))
        g.drawImage(s, p.x - sz / 2, p.y - sz / 2, sz, sz)
      }
      g.globalAlpha = 1
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [])

  return <canvas ref={cv} className={'particles ' + (className ?? '')} />
})
