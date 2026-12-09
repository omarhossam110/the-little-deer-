import type { RefObject } from 'react'
import type { ParticlesHandle } from '../Particles'

export type SceneProps = {
  W: number
  wide: boolean
  cx: number
  phase: 'before' | 'hint' | 'after'
  solved: boolean
  onSolved: () => void
  fx: RefObject<ParticlesHandle>
  setFx: (n: number) => void
}

export function toSvg(svg: SVGSVGElement, clientX: number, clientY: number) {
  const m = svg.getScreenCTM()
  if (!m) return { x: 0, y: 0 }
  const pt = svg.createSVGPoint()
  pt.x = clientX; pt.y = clientY
  const p = pt.matrixTransform(m.inverse())
  return { x: p.x, y: p.y }
}

export function toClient(svg: SVGSVGElement, x: number, y: number) {
  const m = svg.getScreenCTM()
  if (!m) return { x: 0, y: 0 }
  const pt = svg.createSVGPoint()
  pt.x = x; pt.y = y
  const p = pt.matrixTransform(m)
  return { x: p.x, y: p.y }
}

export function burstAt(fx: RefObject<ParticlesHandle>, svg: SVGSVGElement | null, x: number, y: number, n = 40, colors?: string[]) {
  if (!svg || !fx.current) return
  const c = toClient(svg, x, y)
  fx.current.burst(c.x, c.y, n, colors)
}

export function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`
  }
  return d
}

export const GOLD = ['#ffe9a8', '#ffd27a', '#fff4d0']
