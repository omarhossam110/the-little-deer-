import { useEffect, useMemo, useRef, useState } from 'react'
import { Backdrop, Front, Layer, roundTree, rng, useUid } from '../art'
import { Deer } from '../Deer'
import { sfx } from '../audio'
import { GOLD, SceneProps, burstAt, smooth } from './util'

const NORM: [number, number][] = [[0, 0.7], [0.14, 0.36], [0.33, 0.52], [0.5, 0.14], [0.68, 0.4], [0.84, 0.22], [1, 0.62]]

export default function Scene5({ W, cx, wide, phase, solved, onSolved, fx, setFx }: SceneProps) {
  const u = useUid()
  const svg = useRef<SVGSVGElement>(null)
  const active = phase === 'hint'
  const mid = wide ? W * 0.67 : cx
  const span = Math.min(W * (wide ? 0.44 : 0.76), 780)
  const S = useMemo(() => NORM.map(([a, b]) => [mid - span / 2 + a * span, 150 + b * 450] as [number, number]), [mid, span])
  const [n, setN] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const treeX = Math.min(W - 60, S[6][0] + 70)
  const tree = useMemo(() => roundTree(treeX, 900, 760, rng(11)), [treeX])
  const road = useMemo(() => smooth([S[6], [S[6][0] + (treeX - S[6][0]) * 0.3, S[6][1] + 120], [treeX - 8, 640], [treeX, 780]]), [S, treeX])
  const done = n >= 7

  useEffect(() => { setFx(34) }, [setFx])
  useEffect(() => { if (done) { const t = setTimeout(onSolved, 2200); return () => clearTimeout(t) } }, [done, onSolved])

  const tap = (k: number) => {
    if (!active || done) return
    if (k === n) {
      sfx.chime(n)
      burstAt(fx, svg.current, S[k][0], S[k][1], 30, GOLD)
      setN(n + 1)
    } else if (k > n) {
      setWrong(k); setTimeout(() => setWrong(null), 450)
    }
  }
  const segs = S.slice(1).map((p, k) => ({ a: S[k], b: p }))
  const shown = done || solved

  return (
    <>
      <Backdrop W={W} i={4} />
      <Layer W={W} depth={0} pe svgRef={svg} className="hero">
        <defs>
          <radialGradient id={u + 'sg'}><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset=".3" stopColor="#fff0c0" stopOpacity=".7" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
          <linearGradient id={u + 'rd'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2c0" stopOpacity=".9" /><stop offset="1" stopColor="#ffc860" stopOpacity=".15" /></linearGradient>
          <filter id={u + 'bl'} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        {/* the great tree */}
        <g style={{ transformOrigin: `${treeX}px 900px`, transform: shown ? 'scale(1)' : 'scale(.9)', opacity: shown ? 1 : 0, transition: 'opacity 3s ease, transform 3.4s cubic-bezier(.2,.8,.2,1)' }}>
          <path d={tree} fill="#ffd98a" opacity=".32" filter={`url(#${u}bl)`} />
          <path d={tree} fill="#010309" />
          <ellipse cx={treeX} cy="880" rx="150" ry="26" fill="#ffd98a" opacity=".2" />
        </g>
        {segs.map((s, k) => (
          k < n - 1 && (
            <g key={k}>
              <line x1={s.a[0]} y1={s.a[1]} x2={s.b[0]} y2={s.b[1]} stroke="#ffe9a8" strokeWidth="9" opacity=".35" filter={`url(#${u}bl)`} />
              <line className="seg" x1={s.a[0]} y1={s.a[1]} x2={s.b[0]} y2={s.b[1]} stroke="#fff7da" strokeWidth="3" strokeLinecap="round" pathLength="1" />
            </g>
          )
        ))}
        {done && (
          <g>
            <path d={road} fill="none" stroke="#ffd27a" strokeWidth="34" strokeLinecap="round" opacity=".45" filter={`url(#${u}bl)`} className="road" pathLength="1" />
            <path d={road} fill="none" stroke={`url(#${u}rd)`} strokeWidth="14" strokeLinecap="round" className="road" pathLength="1" />
          </g>
        )}
        {S.map((s, k) => {
          const lit = k < n
          const next = active && k === n
          return (
            <g key={k} transform={`translate(${s[0]} ${s[1]})`}><g className={wrong === k ? 'shake' : ''}>
              <circle r={lit ? 54 : 30} fill={`url(#${u}sg)`} opacity={lit ? 1 : 0.55} style={{ transition: 'all .8s' }} />
              <path d={`M0 ${lit ? -22 : -14} Q0 0 ${lit ? 22 : 14} 0 Q0 0 0 ${lit ? 22 : 14} Q0 0 ${lit ? -22 : -14} 0 Q0 0 0 ${lit ? -22 : -14}Z`} fill="#fff" className={lit ? 'spin-slow' : 'tw'} style={{ transition: 'all .8s' }} />
              {next && <circle r="30" fill="none" stroke="#ffe08a" strokeWidth="2.5" className="pulse-ring" />}
              <circle r="50" fill="transparent" style={{ cursor: active && !lit ? 'pointer' : 'default' }} onPointerDown={(e) => { e.stopPropagation(); tap(k) }} />
            </g></g>
          )
        })}
        <Deer x={mid - span / 2 + 50} y={905} s={0.82} head={-22} antlers />
      </Layer>
      <Front W={W} i={4} />
    </>
  )
}
