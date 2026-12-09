import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Backdrop, Front, Layer, useUid } from '../art'
import { Deer } from '../Deer'
import { sfx } from '../audio'
import { GOLD, SceneProps, burstAt, smooth, toSvg } from './util'

const N = 160

export default function Scene2({ W, cx, wide, phase, onSolved, fx, setFx }: SceneProps) {
  const u = useUid()
  const svg = useRef<SVGSVGElement>(null)
  const pathEl = useRef<SVGPathElement>(null)
  const mid = wide ? W * 0.67 : cx
  const span = Math.min(W * (wide ? 0.44 : 0.8), 820)
  const pts = useMemo(
    () => ([[0, 0], [0.16, 0.1], [0.34, 0.04], [0.5, 0.3], [0.64, 0.4], [0.8, 0.62], [0.92, 0.7], [1, 0.96]] as [number, number][])
      .map(([a, b]) => [mid - span / 2 + a * span, 884 - b * 330] as [number, number]),
    [mid, span],
  )
  const d = useMemo(() => smooth(pts), [pts])
  const [samples, setSamples] = useState<{ x: number; y: number }[]>([])
  const [len, setLen] = useState(1000)
  const [p, setP] = useState(0)
  const [landed, setLanded] = useState(false)
  const [walking, setWalking] = useState(false)
  const done = useRef(false)
  const dragging = useRef(false)
  const moved = useRef(false)
  const walkT = useRef<number>()
  const lastChime = useRef(0)
  const active = phase === 'hint'

  useLayoutEffect(() => {
    const el = pathEl.current
    if (!el) return
    const L = el.getTotalLength()
    const arr = []
    for (let i = 0; i <= N; i++) { const q = el.getPointAtLength((L * i) / N); arr.push({ x: q.x, y: q.y }) }
    setSamples(arr); setLen(L)
  }, [d])
  useEffect(() => { setFx(30) }, [setFx])
  useEffect(() => { const t = setTimeout(() => setLanded(true), 4600); return () => clearTimeout(t) }, [])

  const at = (q: number) => samples[Math.min(N, Math.max(0, Math.round(q * N)))] ?? { x: pts[0][0], y: pts[0][1] }

  const advance = (np: number) => {
    if (done.current || np <= p) return
    setP(Math.min(1, np))
    setWalking(true)
    window.clearTimeout(walkT.current)
    walkT.current = window.setTimeout(() => setWalking(false), 700)
    if (np - lastChime.current > 0.13) { lastChime.current = np; sfx.chime(Math.round(np * 7)) }
    const a = at(Math.min(1, np + 0.05))
    burstAt(fx, svg.current, a.x, a.y, 8, GOLD)
    if (np >= 0.985) {
      done.current = true
      setP(1)
      setTimeout(() => setWalking(false), 900)
      burstAt(fx, svg.current, pts[pts.length - 1][0], pts[pts.length - 1][1], 60, GOLD)
      setTimeout(onSolved, 1500)
    }
  }
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!active || done.current) return
    dragging.current = true; moved.current = false
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging.current || !samples.length || !svg.current) return
    const pt = toSvg(svg.current, e.clientX, e.clientY)
    const cur = Math.floor(p * N)
    let best = -1, bd = 1e9
    for (let i = Math.max(0, cur - 2); i <= Math.min(N, cur + 44); i++) {
      const dd = Math.hypot(samples[i].x - pt.x, samples[i].y - pt.y)
      if (dd < bd) { bd = dd; best = i }
    }
    if (bd < 190 && best >= cur) { moved.current = true; advance(best / N) }
  }
  const up = () => {
    if (dragging.current && !moved.current) advance(Math.min(1, p + 0.1))
    dragging.current = false
  }

  const dpos = at(p)
  const orb = at(Math.min(1, p + 0.06))
  const dscale = 0.8 - 0.42 * p
  const start = pts[0]

  return (
    <>
      <Backdrop W={W} i={1} />
      <Layer W={W} depth={0} pe svgRef={svg} className="hero" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <defs>
          <filter id={u + 'bl'} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
          <radialGradient id={u + 'og'}><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset=".25" stopColor="#ffeaa8" stopOpacity=".8" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
          <linearGradient id={u + 'tl'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".95" /></linearGradient>
        </defs>
        <path ref={pathEl} d={d} fill="none" stroke="rgba(255,240,200,.3)" strokeWidth="3" strokeDasharray="2 13" strokeLinecap="round" style={{ opacity: landed ? 1 : 0, transition: 'opacity 2s' }} />
        <path d={d} fill="none" stroke="#ffd27a" strokeWidth="26" strokeLinecap="round" opacity=".55" filter={`url(#${u}bl)`} strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{ transition: 'stroke-dashoffset .5s ease-out' }} />
        <path d={d} fill="none" stroke="#fff7da" strokeWidth="6" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{ transition: 'stroke-dashoffset .5s ease-out' }} />
        {/* the star */}
        <g style={{ transform: `translate(${(p === 0 ? start[0] : orb.x)}px, ${(p === 0 ? start[1] : orb.y) - 14}px)`, transition: 'transform .5s ease-out' }}>
          <g className={landed ? '' : 'fall'}>
            <line className="fall-tail" x1="0" y1="0" x2="-70" y2="-205" stroke={`url(#${u}tl)`} strokeWidth="7" strokeLinecap="round" />
            <circle r="64" fill={`url(#${u}og)`} className={active && p === 0 ? 'orb-pulse' : ''} />
            <path d="M0 -26 Q0 0 26 0 Q0 0 0 26 Q0 0 -26 0 Q0 0 0 -26Z" fill="#fff" className="spin-slow" />
          </g>
        </g>
        <g style={{ transform: `translate(${dpos.x}px, ${dpos.y}px) scale(${dscale})`, transition: 'transform .6s linear' }}>
          <Deer x={0} y={0} s={1} head={-6} walking={walking} aura={0.7} />
        </g>
        {active && p === 0 && landed && <circle cx={start[0]} cy={start[1] - 14} r="52" fill="none" stroke="#ffe08a" strokeWidth="2.5" className="pulse-ring" />}
      </Layer>
      <Front W={W} i={1} />
    </>
  )
}
