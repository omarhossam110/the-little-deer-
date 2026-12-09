import { useEffect, useMemo, useRef, useState } from 'react'
import { Layer, rng, useUid } from '../art'
import { Deer } from '../Deer'
import { sfx } from '../audio'
import necklace from '../necklace.jpg'
import { GOLD, SceneProps, burstAt } from './util'

// stone positions inside the cropped photo (0..1)
const STONES: [number, number][] = [[.158,.263],[.3,.324],[.168,.395],[.213,.487],[.35,.442],[.395,.55],[.49,.555],[.55,.463],[.637,.347],[.676,.521],[.745,.439],[.784,.305],[.408,.737]]

export default function Scene6({ W, cx, phase, onSolved, fx, setFx }: SceneProps) {
  const u = useUid()
  const svg = useRef<SVGSVGElement>(null)
  const active = phase === 'hint'
  const [open, setOpen] = useState(false)
  const [chest, setChest] = useState(false)
  const sc = Math.min(1, W / 760)
  const roots = useMemo(() => {
    const R = rng(77)
    return Array.from({ length: 12 }, () => {
      const x0 = R() * W, x1 = x0 + (R() - 0.5) * W * 0.5, y1 = 140 + R() * 420
      return { d: `M${x0} -40 C${x0 + (R() - 0.5) * 160} ${y1 * 0.35} ${x1 + (R() - 0.5) * 120} ${y1 * 0.7} ${x1} ${y1}`, w: 10 + R() * 34, c: R() > 0.5 ? '#1e120a' : '#2c1a0e' }
    })
  }, [W])
  const motes = useMemo(() => { const R = rng(9); return Array.from({ length: 26 }, () => ({ x: W * (0.06 + R() * 0.88), y: 130 + R() * 560, r: 1.4 + R() * 3, dl: R() * 5 })) }, [W])

  useEffect(() => { const t = setTimeout(() => setOpen(true), 900); return () => clearTimeout(t) }, [])
  useEffect(() => { setFx(chest ? 70 : 40) }, [chest, setFx])
  useEffect(() => { if (chest) { const t = setTimeout(onSolved, 3600); return () => clearTimeout(t) } }, [chest, onSolved])

  const cy = 842
  const tap = () => {
    if (!active || chest) return
    setChest(true)
    sfx.reveal()
    burstAt(fx, svg.current, cx, cy - 110 * sc, 90, GOLD)
    setTimeout(() => burstAt(fx, svg.current, cx, cy - 200 * sc, 60, ['#ffffff', '#fff1c0', '#ffe08a']), 700)
  }
  const curtain = (side: 1 | -1) => {
    const x = (f: number) => (side === 1 ? W * f : W - W * f)
    const o = side === 1 ? -40 : W + 40
    return `M${o} -40 L${x(0.58)} -40 C${x(0.5)} 150 ${x(0.62)} 260 ${x(0.52)} 420 S${x(0.62)} 700 ${x(0.54)} 1040 L${o} 1040Z`
  }

  return (
    <>
      <Layer W={W} depth={0.02}>
        <defs>
          <linearGradient id={u + 'ce'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120a05" stopOpacity=".85" /><stop offset="1" stopColor="#120a05" stopOpacity="0" /></linearGradient>
          <radialGradient id={u + 'bg'} cx=".5" cy=".7" r=".85"><stop offset="0" stopColor="#8a5a22" /><stop offset=".45" stopColor="#40260f" /><stop offset="1" stopColor="#120a05" /></radialGradient>
        </defs>
        <rect width={W} height="1000" fill={`url(#${u}bg)`} />
      </Layer>
      <Layer W={W} depth={0.3}>
        <rect width={W} height="420" fill={`url(#${u}ce)`} />
        {roots.map((r, i) => <path key={i} d={r.d} fill="none" stroke={r.c} strokeWidth={r.w} strokeLinecap="round" />)}
        <path d={`M-10 1000 L-10 300 Q${W * 0.06} 520 ${W * 0.1} 1000Z M${W + 10} 1000 L${W + 10} 300 Q${W * 0.94} 520 ${W * 0.9} 1000Z`} fill="#120a05" opacity=".7" />
      </Layer>
      <Layer W={W} depth={0.1}>
        {motes.map((m, i) => (
          <g key={i} className="tw" style={{ animationDelay: m.dl + 's', animationDuration: 3 + (i % 4) + 's' }}>
            <circle cx={m.x} cy={m.y} r={m.r * 5} fill="#ffd27a" opacity=".12" />
            <circle cx={m.x} cy={m.y} r={m.r} fill="#fff1c0" />
          </g>
        ))}
      </Layer>
      <Layer W={W} depth={0} pe svgRef={svg} className="hero">
        <defs>
          <radialGradient id={u + 'gl'}><stop offset="0" stopColor="#fff2c0" stopOpacity=".95" /><stop offset=".35" stopColor="#ffcf70" stopOpacity=".35" /><stop offset="1" stopColor="#ffcf70" stopOpacity="0" /></radialGradient>
          <linearGradient id={u + 'wd'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5528" /><stop offset="1" stopColor="#4a2a10" /></linearGradient>
          <linearGradient id={u + 'ry'} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff6c8" stopOpacity=".8" /><stop offset="1" stopColor="#fff6c8" stopOpacity="0" /></linearGradient>
          <radialGradient id={u + 'ms'}><stop offset="0" stopColor="#5d7a2f" /><stop offset="1" stopColor="#222f12" /></radialGradient>
        </defs>
        <ellipse cx={cx} cy={cy - 60} rx={380 * sc + 60} ry="300" fill={`url(#${u}gl)`} opacity={chest ? 1 : 0.38} style={{ transition: 'opacity 1.4s' }} />
        <ellipse cx={cx} cy="880" rx={290 * sc + 30} ry="62" fill={`url(#${u}ms)`} />
        {[-210, -150, 120, 190, 70, -60].map((dx, i) => <circle key={i} cx={cx + dx * sc} cy={868 + (i % 3) * 12} r="4" fill="#9fd37a" opacity=".5" />)}
        <g transform={`translate(${cx} ${cy}) scale(${sc})`} className={'chest' + (chest ? ' open' : '')}>
          <g className={'rays' + (chest ? ' on' : '')} style={{ transformOrigin: '0px -110px' }}>
            {[-48, -32, -16, 0, 16, 32, 48].map((a) => <path key={a} d="M0 -110 L-46 -760 L46 -760Z" transform={`rotate(${a} 0 -110)`} fill={`url(#${u}ry)`} />)}
          </g>
          {/* lid standing open behind */}
          <g className="lid-back" style={{ opacity: chest ? 1 : 0, transition: 'opacity .7s .2s' }}>
            <path d="M-104 -108 L-92 -196 Q0 -226 92 -196 L104 -108Z" fill="#3e2310" stroke="#c9a24d" strokeWidth="5" />
            <path d="M-80 -112 L-72 -184 Q0 -206 72 -184 L80 -112Z" fill="#5a3418" />
          </g>
          <rect x="-116" y="-108" width="232" height="108" rx="9" fill={`url(#${u}wd)`} stroke="#2a1608" strokeWidth="3" />
          <ellipse cx="0" cy="-106" rx="106" ry="20" fill="#ffefb8" style={{ opacity: chest ? 1 : 0, transition: 'opacity .6s' }} />
          {[-74, 56].map((x) => <rect key={x} x={x} y="-108" width="18" height="108" fill="#c9a24d" opacity=".9" />)}
          <rect x="-116" y="-30" width="232" height="10" fill="#c9a24d" opacity=".85" />
          {/* lid, closed */}
          <g style={{ transform: chest ? 'translateY(-70px) scaleY(.2)' : 'none', transformOrigin: '0px -108px', opacity: chest ? 0 : 1, transition: 'transform .8s ease-in, opacity .6s .15s' }}>
            <path d="M-122 -108 L-122 -128 Q0 -196 122 -128 L122 -108Z" fill="#6b4220" stroke="#2a1608" strokeWidth="3" />
            {[-74, 56].map((x) => <path key={x} d={`M${x} -108 L${x} -146 Q${x + 9} -149 ${x + 18} -146 L${x + 18} -108Z`} fill="#c9a24d" />)}
            <rect x="-14" y="-130" width="28" height="34" rx="5" fill="#e0b85a" stroke="#8a6a24" strokeWidth="2" />
            <circle cx="0" cy="-116" r="4" fill="#2a1608" />
          </g>
          {active && !chest && <circle cy="-90" r="120" fill="none" stroke="#ffe08a" strokeWidth="2.5" className="pulse-ring" />}
          <rect x="-130" y="-210" width="260" height="215" fill="transparent" style={{ cursor: active && !chest ? 'pointer' : 'default' }} onPointerDown={(e) => { e.stopPropagation(); tap() }} />
        </g>
        <Deer x={Math.max(110, cx - 290 * sc)} y={905} s={0.78} head={14} antlers />
      </Layer>
      <Layer W={W} depth={0.9}>
        <path d={`M-20 1010 Q${W * 0.5} 940 ${W + 20} 1010Z`} fill="#120a05" />
      </Layer>
      <Layer W={W} depth={0} className="curtains">
        <defs><linearGradient id={u + 'cu'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0f0804" /><stop offset="1" stopColor="#2a190c" /></linearGradient></defs>
        <g className={'curtain l' + (open ? ' open' : '')}><path d={curtain(1)} fill={`url(#${u}cu)`} />{[0.2, 0.34, 0.46].map((f) => <path key={f} d={`M${W * f} -20 C${W * (f + 0.05)} 300 ${W * (f - 0.05)} 600 ${W * f} 1020`} fill="none" stroke="#3a2412" strokeWidth="16" strokeLinecap="round" />)}</g>
        <g className={'curtain r' + (open ? ' open' : '')}><path d={curtain(-1)} fill={`url(#${u}cu)`} />{[0.2, 0.34, 0.46].map((f) => <path key={f} d={`M${W - W * f} -20 C${W - W * (f + 0.05)} 300 ${W - W * (f - 0.05)} 600 ${W - W * f} 1020`} fill="none" stroke="#3a2412" strokeWidth="16" strokeLinecap="round" />)}</g>
      </Layer>
      <div className={'reveal' + (chest ? ' on' : '')} style={{ left: (cx / W) * 100 + '%' }}>
        <div className="reveal-halo" />
        <div className="reveal-photo">
          <img src={necklace} alt="The deer necklace" draggable={false} />
          {STONES.map(([x, y], i) => <i key={i} className="sp" style={{ left: x * 100 + '%', top: y * 100 + '%', animationDelay: 1.6 + i * 0.22 + 's' }} />)}
        </div>
      </div>
    </>
  )
}
