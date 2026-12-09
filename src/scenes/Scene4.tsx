import { useEffect, useRef, useState } from 'react'
import { Backdrop, Front, Layer, useUid } from '../art'
import { Deer } from '../Deer'
import { sfx } from '../audio'
import { GOLD, SceneProps, burstAt, toSvg } from './util'

const LET = ['T', 'O', 'T', 'Y']

export default function Scene4({ W, cx, phase, solved, onSolved, fx, setFx }: SceneProps) {
  const u = useUid()
  const svg = useRef<SVGSVGElement>(null)
  const active = phase === 'hint'
  const sp = Math.min(140, (W - 150) / 4)
  const slots = LET.map((ch, j) => ({ ch, x: cx + (j - 1.5) * sp, y: 300 }))
  const homes = [[-1.55, 520], [-0.45, 612], [0.6, 540], [1.6, 622]].map(([a, y]) => ({ x: cx + a * sp, y }))
  const [pos, setPos] = useState(homes.map((h) => ({ ...h })))
  const [placed, setPlaced] = useState<(number | null)[]>([null, null, null, null])
  const [dragging, setDragging] = useState<number | null>(null)
  const off = useRef({ x: 0, y: 0 })
  const homeKey = homes.map((h) => h.x + ',' + h.y).join('|')

  useEffect(() => { setFx(44) }, [setFx])
  useEffect(() => { setPos((p) => p.map((q, i) => (placed.includes(i) ? q : { ...homes[i] }))) /* eslint-disable-next-line */ }, [homeKey])
  useEffect(() => {
    if (placed.every((v) => v !== null)) { const t = setTimeout(onSolved, 1100); return () => clearTimeout(t) }
  }, [placed, onSolved])

  const isPlaced = (i: number) => placed.includes(i)
  const down = (i: number) => (e: React.PointerEvent) => {
    if (!active || isPlaced(i) || !svg.current) return
    e.stopPropagation()
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    const pt = toSvg(svg.current, e.clientX, e.clientY)
    off.current = { x: pos[i].x - pt.x, y: pos[i].y - pt.y }
    setDragging(i)
  }
  const move = (i: number) => (e: React.PointerEvent) => {
    if (dragging !== i || !svg.current) return
    const pt = toSvg(svg.current, e.clientX, e.clientY)
    setPos((p) => p.map((q, k) => (k === i ? { x: pt.x + off.current.x, y: pt.y + off.current.y } : q)))
  }
  const up = (i: number) => () => {
    if (dragging !== i) return
    setDragging(null)
    const q = pos[i]
    const j = slots.findIndex((s, k) => s.ch === LET[i] && placed[k] === null && Math.hypot(s.x - q.x, s.y - q.y) < 84)
    if (j >= 0) {
      sfx.snap()
      setPos((p) => p.map((v, k) => (k === i ? { x: slots[j].x, y: slots[j].y } : v)))
      setPlaced((pl) => pl.map((v, k) => (k === j ? i : v)))
      burstAt(fx, svg.current, slots[j].x, slots[j].y, 36, GOLD)
    } else {
      setPos((p) => p.map((v, k) => (k === i ? { ...homes[i] } : v)))
    }
  }

  return (
    <>
      <Backdrop W={W} i={3} />
      <Layer W={W} depth={0} pe svgRef={svg} className="hero hero-drag">
        <defs>
          <radialGradient id={u + 'ob'}><stop offset="0" stopColor="#fff5d0" stopOpacity=".95" /><stop offset=".45" stopColor="#ffd98a" stopOpacity=".35" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
          <radialGradient id={u + 'sh'}><stop offset="0" stopColor="#fff2c0" stopOpacity=".8" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        </defs>
        {solved && <circle cx={cx} cy="300" r="460" fill={`url(#${u}sh)`} className="shine-grow" />}
        {slots.map((s, j) => (
          <g key={j} transform={`translate(${s.x} ${s.y})`}>
            <circle r="48" fill="none" stroke="#ffe3a0" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" opacity={placed[j] === null ? 0.55 : 0} />
            <text className="orb-letter" y="16" textAnchor="middle" fontSize="50" opacity=".2" fill="#ffe3a0">{s.ch}</text>
          </g>
        ))}
        {LET.map((ch, i) => {
          const done = isPlaced(i)
          return (
            <g key={i} className={'orb' + (dragging === i ? ' drag' : '') + (done ? ' set' : '') + (active && !done ? ' ready' : '')} style={{ transform: `translate(${pos[i].x}px, ${pos[i].y}px)`, cursor: active && !done ? 'grab' : 'default' }}
              onPointerDown={down(i)} onPointerMove={move(i)} onPointerUp={up(i)} onPointerCancel={up(i)}>
              <g className="orb-float" style={{ animationDelay: i * 0.6 + 's' }}>
                <circle r="76" fill={`url(#${u}ob)`} />
                <circle r="44" fill="rgba(255,226,150,.14)" stroke="#ffe3a0" strokeWidth="2" />
                <text className="orb-letter" y="17" textAnchor="middle" fontSize="52" fill="#fff4cf">{ch}</text>
              </g>
            </g>
          )
        })}
        <Deer x={cx} y={905} s={0.8} head={-20} antlers={solved} />
      </Layer>
      <Front W={W} i={3} />
    </>
  )
}
