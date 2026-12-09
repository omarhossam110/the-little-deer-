import { ReactNode, Ref, useId, useMemo } from 'react'

export const rng = (seed: number) => {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const useUid = () => useId().replace(/:/g, '')

export type TreeSpec = { c: string; kind: 'pine' | 'round'; n: number; base: number; h: [number, number]; d: number; o?: number }
export type Theme = {
  skyTop: string; skyMid: string; skyBot: string
  stars: number
  moon?: { x: number; y: number; r: number; c?: string; front?: boolean }
  hills: { c: string; base: number; amp: number; d: number }[]
  trees: TreeSpec[]
  fog: string; fogA: number
  ground: string; groundTop: string
  grass: string
}

export const THEMES: Theme[] = [
  { // 1 quiet forest
    skyTop: '#050a1c', skyMid: '#0d1a3e', skyBot: '#1d3266', stars: 90,
    hills: [{ c: '#14224d', base: 640, amp: 70, d: 0.08 }, { c: '#101c42', base: 700, amp: 60, d: 0.14 }],
    trees: [
      { c: '#0e1a40', kind: 'pine', n: 16, base: 740, h: [260, 420], d: 0.22, o: 0.9 },
      { c: '#0a1434', kind: 'round', n: 7, base: 800, h: [620, 860], d: 0.42 },
      { c: '#070f28', kind: 'pine', n: 10, base: 860, h: [380, 560], d: 0.6 },
    ],
    fog: '#5a78b8', fogA: 0.2, ground: '#071028', groundTop: '#0f1d44', grass: '#050b1d',
  },
  { // 2 first star
    skyTop: '#06061c', skyMid: '#151245', skyBot: '#2c2a6e', stars: 140,
    hills: [{ c: '#1a1a52', base: 660, amp: 80, d: 0.08 }, { c: '#131448', base: 720, amp: 60, d: 0.14 }],
    trees: [
      { c: '#14154a', kind: 'pine', n: 18, base: 760, h: [240, 400], d: 0.22, o: 0.9 },
      { c: '#0c0e36', kind: 'round', n: 6, base: 820, h: [640, 880], d: 0.42 },
      { c: '#080a28', kind: 'pine', n: 9, base: 880, h: [380, 560], d: 0.6 },
    ],
    fog: '#7a74c8', fogA: 0.18, ground: '#08092a', groundTop: '#14174a', grass: '#05061c',
  },
  { // 3 river
    skyTop: '#04101f', skyMid: '#0b2547', skyBot: '#1b4a78', stars: 110,
    moon: { x: 0.62, y: 440, r: 70, front: true },
    hills: [{ c: '#12335a', base: 600, amp: 60, d: 0.08 }, { c: '#0e2a4e', base: 640, amp: 50, d: 0.14 }],
    trees: [
      { c: '#0d2a4d', kind: 'pine', n: 16, base: 640, h: [220, 360], d: 0.22, o: 0.9 },
      { c: '#081c38', kind: 'round', n: 6, base: 700, h: [560, 800], d: 0.42 },
    ],
    fog: '#6fa3d8', fogA: 0.22, ground: '#061830', groundTop: '#0d2a4d', grass: '#04101f',
  },
  { // 4 the name
    skyTop: '#070522', skyMid: '#1d1050', skyBot: '#3d2878', stars: 190,
    moon: { x: 0.84, y: 190, r: 56, front: true },
    hills: [{ c: '#2a1a62', base: 680, amp: 70, d: 0.08 }, { c: '#1f1352', base: 730, amp: 50, d: 0.14 }],
    trees: [
      { c: '#1c1050', kind: 'pine', n: 14, base: 780, h: [240, 380], d: 0.22, o: 0.9 },
      { c: '#0e0836', kind: 'round', n: 5, base: 840, h: [640, 880], d: 0.5 },
    ],
    fog: '#9b82e0', fogA: 0.16, ground: '#0a0630', groundTop: '#1b1050', grass: '#060321',
  },
  { // 5 stars align
    skyTop: '#03061a', skyMid: '#0a1442', skyBot: '#1b2f78', stars: 260,
    hills: [{ c: '#12205a', base: 720, amp: 60, d: 0.08 }, { c: '#0d1a4e', base: 760, amp: 50, d: 0.14 }],
    trees: [
      { c: '#0e1a50', kind: 'pine', n: 18, base: 800, h: [200, 340], d: 0.22, o: 0.9 },
      { c: '#070f34', kind: 'pine', n: 9, base: 890, h: [340, 520], d: 0.6 },
    ],
    fog: '#5f7fd0', fogA: 0.18, ground: '#050c2c', groundTop: '#0c1850', grass: '#030721',
  },
  { // 6 chamber (warm)
    skyTop: '#1a0e06', skyMid: '#3a2210', skyBot: '#6a4018', stars: 0,
    hills: [], trees: [],
    fog: '#ffcf80', fogA: 0.12, ground: '#2a1a0c', groundTop: '#4a3216', grass: '#1a0f06',
  },
]

export function Layer({ W, depth = 0, children, className = '', pe = false, svgRef, ...rest }: { W: number; depth?: number; children: ReactNode; className?: string; pe?: boolean; svgRef?: Ref<SVGSVGElement> } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg ref={svgRef} {...rest} className={'layer ' + className} viewBox={`0 0 ${W} 1000`} preserveAspectRatio="xMidYMid slice" style={{ ['--d' as string]: depth, pointerEvents: pe ? 'auto' : 'none' }}>
      {children}
    </svg>
  )
}

/* ───────── pieces (return svg fragments so they can be reused in thumbnails) ───────── */

export function Moon({ W, t }: { W: number; t: Theme }) {
  const u = useUid()
  if (!t.moon) return null
  return (
    <g>
      <defs><radialGradient id={u + 'mg'}><stop offset="0" stopColor="#fff6d6" stopOpacity=".5" /><stop offset="1" stopColor="#fff6d6" stopOpacity="0" /></radialGradient></defs>
      <circle cx={t.moon.x * W} cy={t.moon.y} r={t.moon.r * 4.2} fill={`url(#${u}mg)`} />
      <circle cx={t.moon.x * W} cy={t.moon.y} r={t.moon.r} fill={t.moon.c ?? '#f8f0d2'} />
      <circle cx={t.moon.x * W - t.moon.r * 0.3} cy={t.moon.y - t.moon.r * 0.2} r={t.moon.r * 0.22} fill="#e5d9b4" opacity=".5" />
      <circle cx={t.moon.x * W + t.moon.r * 0.32} cy={t.moon.y + t.moon.r * 0.28} r={t.moon.r * 0.15} fill="#e5d9b4" opacity=".45" />
    </g>
  )
}

export function Sky({ W, t, seed }: { W: number; t: Theme; seed: number }) {
  const u = useUid()
  const stars = useMemo(() => {
    const R = rng(seed)
    return Array.from({ length: Math.round(t.stars * (W / 1000 > 1 ? Math.min(W / 1000, 1.8) : 1)) }, () => ({
      x: R() * W, y: R() * 640, r: 0.5 + R() * 1.6, dl: R() * 6, du: 2.5 + R() * 4, o: 0.35 + R() * 0.65, big: R() > 0.94,
    }))
  }, [W, seed, t.stars])
  return (
    <>
      <defs>
        <linearGradient id={u + 'sk'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.skyTop} /><stop offset=".55" stopColor={t.skyMid} /><stop offset="1" stopColor={t.skyBot} />
        </linearGradient>
      </defs>
      <rect width={W} height="1000" fill={`url(#${u}sk)`} />
      {stars.map((s, i) => s.big ? (
        <path key={i} className="tw" style={{ animationDelay: s.dl + 's', animationDuration: s.du + 's' }} fill="#fff8e0" opacity={s.o}
          d={`M${s.x} ${s.y - s.r * 4.5} Q${s.x} ${s.y} ${s.x + s.r * 4.5} ${s.y} Q${s.x} ${s.y} ${s.x} ${s.y + s.r * 4.5} Q${s.x} ${s.y} ${s.x - s.r * 4.5} ${s.y} Q${s.x} ${s.y} ${s.x} ${s.y - s.r * 4.5}Z`} />
      ) : (
        <circle key={i} className="tw" style={{ animationDelay: s.dl + 's', animationDuration: s.du + 's' }} cx={s.x} cy={s.y} r={s.r} fill="#fff8e0" opacity={s.o} />
      ))}
      {t.moon && !t.moon.front && <Moon W={W} t={t} />}
    </>
  )
}

function hillPath(R: () => number, W: number, base: number, amp: number) {
  const p1 = R() * 6, p2 = R() * 6, f1 = 0.003 + R() * 0.002, f2 = 0.01 + R() * 0.004
  const pts: [number, number][] = []
  for (let x = -60; x <= W + 60; x += 50) pts.push([x, base - amp * (0.6 * Math.sin(x * f1 + p1) + 0.4 * Math.sin(x * f2 + p2))])
  let d = `M${pts[0][0]} 1000 L${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
    d += ` Q${x0} ${y0} ${(x0 + x1) / 2} ${(y0 + y1) / 2}`
  }
  return d + ` L${W + 60} 1000Z`
}

export function Hill({ W, c, base, amp, seed }: { W: number; c: string; base: number; amp: number; seed: number }) {
  const d = useMemo(() => hillPath(rng(seed), W, base, amp), [W, base, amp, seed])
  return <path d={d} fill={c} />
}

export function pine(x: number, base: number, h: number, R: () => number) {
  const w = h * (0.26 + R() * 0.08), T = 5 + Math.floor(R() * 2), top = base - h
  let d = `M${x} ${top}`
  const hw: number[] = [], ys: number[] = []
  for (let k = 1; k <= T; k++) { hw.push((w / 2) * (0.25 + 0.75 * (k / T))); ys.push(top + h * 0.88 * (k / T)) }
  for (let k = 0; k < T; k++) d += ` L${x + hw[k]} ${ys[k]} L${x + hw[k] * 0.42} ${ys[k] - h * 0.035}`
  d += ` L${x + w * 0.05} ${base - h * 0.04} L${x + w * 0.05} ${base} L${x - w * 0.05} ${base} L${x - w * 0.05} ${base - h * 0.04}`
  for (let k = T - 1; k >= 0; k--) d += ` L${x - hw[k] * 0.42} ${ys[k] - h * 0.035} L${x - hw[k]} ${ys[k]}`
  return d + 'Z'
}
export function roundTree(x: number, base: number, h: number, R: () => number) {
  const tw = h * (0.03 + R() * 0.018), cr = h * (0.13 + R() * 0.05), top = base - h
  let d = `M${x - tw * 1.7} ${base} Q${x - tw * 0.6} ${base - h * 0.1} ${x - tw} ${base - h * 0.4} L${x - tw * 0.7} ${top + cr} L${x + tw * 0.7} ${top + cr} L${x + tw} ${base - h * 0.4} Q${x + tw * 0.6} ${base - h * 0.1} ${x + tw * 1.7} ${base}Z`
  for (let i = 0; i < 6; i++) {
    const bx = x + (R() - 0.5) * cr * 3.2, by = top + cr * (0.1 + R() * 1.2), br = cr * (0.65 + R() * 0.6)
    d += ` M${bx - br} ${by} a${br} ${br} 0 1 0 ${2 * br} 0 a${br} ${br} 0 1 0 ${-2 * br} 0Z`
  }
  return d
}
export function Trees({ W, spec, seed }: { W: number; spec: TreeSpec; seed: number }) {
  const d = useMemo(() => {
    const R = rng(seed)
    const n = Math.max(3, Math.round(spec.n * Math.max(0.6, W / 1000)))
    let out = ''
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.2 + R() * 0.6) / n) * (W + 160) - 80
      const h = spec.h[0] + R() * (spec.h[1] - spec.h[0])
      out += (spec.kind === 'pine' ? pine(x, spec.base + R() * 14, h, R) : roundTree(x, spec.base + R() * 14, h, R)) + ' '
    }
    return out
  }, [W, spec, seed])
  return <path d={d} fill={spec.c} opacity={spec.o ?? 1} />
}

export function Fog({ W, color, a, y, drift = 1 }: { W: number; color: string; a: number; y: number; drift?: number }) {
  const u = useUid()
  return (
    <>
      <defs><radialGradient id={u + 'f'}><stop offset="0" stopColor={color} stopOpacity={a} /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient></defs>
      <g className={drift > 0 ? 'drift' : ''} style={{ animationDuration: 38 / Math.max(0.3, drift) + 's' }}>
        {[0.1, 0.45, 0.8, 1.1].map((f, i) => (
          <ellipse key={i} cx={f * W} cy={y + (i % 2) * 40} rx={Math.max(260, W * 0.34)} ry={86} fill={`url(#${u}f)`} />
        ))}
      </g>
    </>
  )
}

export function Ground({ W, t }: { W: number; t: Theme }) {
  const u = useUid()
  return (
    <>
      <defs><linearGradient id={u + 'g'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.groundTop} /><stop offset="1" stopColor={t.ground} /></linearGradient></defs>
      <path d={`M-20 1000 L-20 905 Q${W * 0.25} 880 ${W * 0.5} 896 T${W + 20} 890 L${W + 20} 1000Z`} fill={`url(#${u}g)`} />
    </>
  )
}

export function Grass({ W, c, seed }: { W: number; c: string; seed: number }) {
  const d = useMemo(() => {
    const R = rng(seed)
    let out = ''
    for (let x = -10; x < W + 20; x += 13) {
      const h = 26 + R() * 70, lean = (R() - 0.5) * 26, y = 1004
      out += `M${x} ${y} Q${x + lean * 0.3} ${y - h * 0.6} ${x + lean} ${y - h} Q${x + lean * 0.5 + 6} ${y - h * 0.55} ${x + 9} ${y}Z `
    }
    return out
  }, [W, seed])
  return <path d={d} fill={c} />
}

export function Trunks({ W, c, seed, gap = 1 }: { W: number; c: string; seed: number; gap?: number }) {
  const R = useMemo(() => rng(seed), [seed])
  const edge = (side: 1 | -1) => {
    const w = 70 + R() * 36, x = side === 1 ? -w * 0.25 : W + w * 0.25
    const s = side === 1 ? 1 : -1
    return `M${x - s * w * 0.5} 1010 Q${x - s * w * 0.55} 920 ${x - s * w * 0.35} 760 L${x - s * w * 0.28} -20 L${x + s * w * 0.7} -20 L${x + s * w * 0.62} 760 Q${x + s * w * 0.82} 930 ${x + s * w * 1.35} 1010Z`
  }
  return <path d={edge(1) + ' ' + edge(-1)} fill={c} opacity={gap} />
}

/* ───────── full backdrop, with parallax layers ───────── */

export function Backdrop({ W, i }: { W: number; i: number }) {
  const t = THEMES[i]
  const seed = 17 + i * 101
  return (
    <>
      <Layer W={W} depth={0.03}><Sky W={W} t={t} seed={seed} /></Layer>
      {t.hills.map((h, k) => <Layer key={k} W={W} depth={h.d}><Hill W={W} c={h.c} base={h.base} amp={h.amp} seed={seed + k * 7} /></Layer>)}
      {t.trees.map((s, k) => (
        <Layer key={'t' + k} W={W} depth={s.d}>
          <Trees W={W} spec={s} seed={seed + 31 * (k + 1)} />
          {k === 0 && <Fog W={W} color={t.fog} a={t.fogA} y={s.base - 40} drift={1} />}
        </Layer>
      ))}
      {t.moon?.front && <Layer W={W} depth={0.1}><Moon W={W} t={t} /></Layer>}
      <Layer W={W} depth={0.5}><Fog W={W} color={t.fog} a={t.fogA * 0.9} y={850} drift={0.6} /></Layer>
      <Layer W={W} depth={0}><Ground W={W} t={t} /></Layer>
    </>
  )
}

export function Front({ W, i }: { W: number; i: number }) {
  const t = THEMES[i]
  const seed = 900 + i * 13
  return (
    <>
      <Layer W={W} depth={1}><Grass W={W} c={t.grass} seed={seed} /></Layer>
      <Layer W={W} depth={0.85}><Trunks W={W} c={t.grass} seed={seed + 3} /></Layer>
    </>
  )
}
