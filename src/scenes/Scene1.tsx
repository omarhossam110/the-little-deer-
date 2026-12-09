import { useEffect, useRef, useState } from 'react'
import { Backdrop, Front, Layer, useUid } from '../art'
import { Deer } from '../Deer'
import { sfx } from '../audio'
import { GOLD, SceneProps, burstAt, smooth } from './util'

const CORD = [190, 262, 224, 284, 206]

export default function Scene1({ W, cx, phase, onSolved, fx, setFx }: SceneProps) {
  const u = useUid()
  const svg = useRef<SVGSVGElement>(null)
  const [lit, setLit] = useState([false, false, false, false, false])
  const active = phase === 'hint'
  const gap = Math.min(150, (W - 150) / 4.6)
  const span = gap * 2.6
  const by = (x: number) => 150 - 46 * (1 - Math.min(2.5, Math.pow((x - cx) / span, 2)))
  const L = [-2, -1, 0, 1, 2].map((k, i) => { const x = cx + k * gap; return { x, top: by(x), y: by(x) + CORD[i] } })
  const n = lit.filter(Boolean).length
  const branch = smooth([-40, cx - span * 1.2, cx - span * 0.6, cx, cx + span * 0.6, cx + span * 1.2, W + 40].map((x) => [x, by(x)] as [number, number]))

  useEffect(() => { setFx(20 + n * 12) }, [n, setFx])
  useEffect(() => {
    if (n === 5) { const t = setTimeout(onSolved, 1400); return () => clearTimeout(t) }
  }, [n, onSolved])

  const tap = (i: number) => {
    if (!active || lit[i]) return
    sfx.light()
    setLit((a) => a.map((v, k) => (k === i ? true : v)))
    burstAt(fx, svg.current, L[i].x, L[i].y, 34, GOLD)
  }

  return (
    <>
      <Backdrop W={W} i={0} />
      <Layer W={W} depth={0} pe svgRef={svg} className="hero">
        <defs>
          <radialGradient id={u + 'lg'}><stop offset="0" stopColor="#ffd37a" stopOpacity=".7" /><stop offset=".4" stopColor="#ffb85a" stopOpacity=".22" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
          <radialGradient id={u + 'warm'} cx=".5" cy=".62" r=".6"><stop offset="0" stopColor="#ffb85a" stopOpacity=".5" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
          <linearGradient id={u + 'gl'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1b8" /><stop offset="1" stopColor="#ffb54a" /></linearGradient>
        </defs>
        <rect width={W} height="1000" fill={`url(#${u}warm)`} style={{ opacity: n / 5, transition: 'opacity 1.6s ease' }} />
        <path d={branch} fill="none" stroke="#050a1b" strokeWidth="20" strokeLinecap="round" />
        <path d={branch} fill="none" stroke="#0e1a3e" strokeWidth="4" strokeLinecap="round" transform="translate(0 -5)" opacity=".7" />
        {L.map((l, i) => (
          <g key={i} transform={`translate(${l.x} ${l.y})`} className={'lantern' + (lit[i] ? ' lit' : '')}>
            <line x1="0" y1={l.top - l.y} x2="0" y2="-44" stroke="#2b3a66" strokeWidth="3" />
            <circle className="glow" r="190" fill={`url(#${u}lg)`} />
            <path d="M-26 -40 L26 -40 L18 -54 L-18 -54Z" fill="#c9a24d" />
            <circle cy="-56" r="4" fill="#c9a24d" />
            <rect className="glass" x="-23" y="-40" width="46" height="74" rx="9" stroke="#c9a24d" strokeWidth="3" />
            <path d="M-23 -4 H23 M0 -40 V34" stroke="#c9a24d" strokeWidth="2" opacity=".65" />
            <path className="flame" d="M0 20 C-10 6 -7 -9 0 -24 C7 -9 10 6 0 20Z" fill={`url(#${u}gl)`} />
            <path d="M-27 34 L27 34 L20 46 L-20 46Z" fill="#c9a24d" />
            {active && !lit[i] && <circle className="pulse-ring" r="34" fill="none" stroke="#ffe08a" strokeWidth="2.5" />}
            <circle r="62" fill="transparent" style={{ cursor: active && !lit[i] ? 'pointer' : 'default' }} onPointerDown={(e) => { e.stopPropagation(); tap(i) }} />
          </g>
        ))}
        <Deer x={cx - 20} y={905} s={0.78} head={-8} />
      </Layer>
      <Front W={W} i={0} />
    </>
  )
}
