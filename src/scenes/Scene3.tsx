import { useEffect, useMemo, useRef, useState } from 'react'
import { Backdrop, Front, Layer, THEMES, rng, useUid } from '../art'
import { Deer } from '../Deer'
import { sfx } from '../audio'
import { WHISPERS } from '../story'
import { SceneProps, burstAt } from './util'

const SILVER = ['#cfe6ff', '#9fc4f0', '#ffffff']

export default function Scene3({ W, cx, wide, phase, onSolved, fx, setFx }: SceneProps) {
  const u = useUid()
  const svg = useRef<SVGSVGElement>(null)
  const active = phase === 'hint'
  const f = Math.min(1, (W - 140) / 520)
  const R = [{ x: cx - 200 * f, y: 708, s: 0.85 }, { x: cx + 40 * f, y: 768, s: 1.15 }, { x: cx + 260 * f, y: 724, s: 0.95 }]
  const [order, setOrder] = useState<number[]>([])
  const moonX = (THEMES[2].moon?.x ?? 0.6) * W
  const streaks = useMemo(() => { const r = rng(5); return Array.from({ length: 11 }, (_, i) => ({ y: 662 + i * 16, rx: 22 + r() * 60 - i * 1.2, dx: (r() - 0.5) * 40, dl: r() * 3 })) }, [])
  useEffect(() => { setFx(26) }, [setFx])
  useEffect(() => {
    if (order.length === 3) { const t = setTimeout(onSolved, 2600); return () => clearTimeout(t) }
  }, [order.length, onSolved])

  const tap = (i: number) => {
    if (!active || order.includes(i)) return
    sfx.ripple()
    setOrder((o) => [...o, i])
    burstAt(fx, svg.current, R[i].x, R[i].y, 26, SILVER)
  }
  const river = `M-20 650 Q${W * 0.3} 628 ${W * 0.6} 648 T${W + 20} 640 L${W + 20} 826 Q${W * 0.7} 858 ${W * 0.4} 834 T-20 846Z`
  const shown = order.map((_, k) => k)

  return (
    <>
      <Backdrop W={W} i={2} />
      <Layer W={W} depth={0.04}>
        <defs>
          <linearGradient id={u + 'rv'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9cdf2" stopOpacity=".95" /><stop offset=".5" stopColor="#4f83b8" stopOpacity=".95" /><stop offset="1" stopColor="#1d4673" /></linearGradient>
        </defs>
        <path d={river} fill={`url(#${u}rv)`} />
        <g className="shimmer">{streaks.map((s, i) => <ellipse key={i} cx={moonX + s.dx} cy={s.y} rx={Math.max(8, s.rx)} ry="3" fill="#fff6d6" opacity=".5" style={{ animationDelay: s.dl + 's' }} />)}</g>
      </Layer>
      <Layer W={W} depth={0} pe svgRef={svg} className="hero">
        {R.map((r, i) => {
          const done = order.includes(i)
          return (
            <g key={i} transform={`translate(${r.x} ${r.y}) scale(${r.s})`} className={'ripple' + (done ? ' done' : '')}>
              {[34, 58, 84].map((rx, k) => <ellipse key={k} rx={rx} ry={rx * 0.3} fill="none" stroke="#e6f3ff" strokeWidth="2.4" style={{ animationDelay: k * 0.7 + 's' }} />)}
              {done && <ellipse rx="40" ry="12" fill="none" stroke="#fff" strokeWidth="3" className="ripple-burst" />}
              <ellipse rx="96" ry="40" fill="transparent" style={{ cursor: active && !done ? 'pointer' : 'default' }} onPointerDown={(e) => { e.stopPropagation(); tap(i) }} />
            </g>
          )
        })}
        <Deer x={cx - 120 * f} y={905} s={0.85} head={34} />
      </Layer>
      <Front W={W} i={2} />
      <div className={'whispers' + (wide ? ' wide' : '')}>
        {shown.map((k) => (
          <p key={k} className={k === order.length - 1 ? 'new' : 'old'}>{WHISPERS[k]}</p>
        ))}
      </div>
    </>
  )
}
