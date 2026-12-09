import { useId } from 'react'
import { Deer } from './Deer'
import { HER_NAME } from './config'

const GOLD_STOPS = (
  <>
    <stop offset="0" stopColor="#fff3c2" /><stop offset=".35" stopColor="#e8c068" /><stop offset=".65" stopColor="#b98a2e" /><stop offset="1" stopColor="#f6dc8a" />
  </>
)

function Corner({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke="url(#gold)" strokeWidth="2" strokeLinecap="round">
      <path d="M0 0 C 0 40 20 60 60 60" />
      <path d="M12 12 C 12 34 24 46 46 46" opacity=".7" />
      <circle cx="68" cy="60" r="3.2" fill="url(#gold)" stroke="none" />
      <circle cx="0" cy="68" r="3.2" fill="url(#gold)" stroke="none" />
    </g>
  )
}

export function CoverFront({ variant }: { variant: 'front' | 'end' }) {
  const u = useId().replace(/:/g, '')
  const end = variant === 'end'
  const dots = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return [300 + Math.cos(a) * 176, 440 + Math.sin(a) * 176] })
  const rays = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [300 + Math.cos(a) * 60, 440 + Math.sin(a) * 60, 300 + Math.cos(a) * 150, 440 + Math.sin(a) * 150] })
  return (
    <svg className="cover-svg" viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">{GOLD_STOPS}</linearGradient>
        <linearGradient id={u + 'lt'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#16264f" /><stop offset=".5" stopColor="#0c1738" /><stop offset="1" stopColor="#070e26" /></linearGradient>
        <radialGradient id={u + 'em'}><stop offset="0" stopColor="#ffd88a" stopOpacity=".38" /><stop offset="1" stopColor="#ffd88a" stopOpacity="0" /></radialGradient>
        <filter id={u + 'nz'}><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0" /></filter>
        <filter id={u + 'gw'} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="600" height="860" fill={`url(#${u}lt)`} />
      <rect width="600" height="860" filter={`url(#${u}nz)`} opacity=".35" />
      <rect x="26" y="26" width="548" height="808" rx="6" fill="none" stroke="url(#gold)" strokeWidth="3" />
      <rect x="40" y="40" width="520" height="780" rx="3" fill="none" stroke="url(#gold)" strokeWidth="1.2" opacity=".8" />
      <Corner x={52} y={52} r={0} /><Corner x={548} y={52} r={90} /><Corner x={548} y={808} r={180} /><Corner x={52} y={808} r={270} />

      {!end ? (
        <>
          <text x="300" y="106" textAnchor="middle" fontSize="20" letterSpacing="14" fill="url(#gold)">✦ ✧ ✦</text>
          <text x="300" y="168" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="600" fontSize="50" letterSpacing="7" fill="url(#gold)">THE LITTLE</text>
          <text x="300" y="226" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="600" fontSize="50" letterSpacing="7" fill="url(#gold)">DEER</text>
          <text x="300" y="276" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontStyle="italic" fontWeight="500" fontSize="34" fill="#f1d68f">who followed the stars</text>
        </>
      ) : (
        <>
          <text x="300" y="228" textAnchor="middle" fontFamily="'Great Vibes', cursive" fontSize="170" fill="#ffd98a" filter={`url(#${u}gw)`} opacity=".8">Toty</text>
          <text x="300" y="228" textAnchor="middle" fontFamily="'Great Vibes', cursive" fontSize="170" fill="url(#gold)">Toty</text>
          <text x="300" y="312" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontStyle="italic" fontWeight="500" fontSize="26" letterSpacing="2" fill="#f1d68f">The Little Deer Who Followed the Stars</text>
        </>
      )}

      <g transform="translate(0 34)">
      <circle cx="300" cy="440" r="205" fill={`url(#${u}em)`} />
      <circle cx="300" cy="440" r="186" fill="none" stroke="url(#gold)" strokeWidth="2" />
      <circle cx="300" cy="440" r="168" fill="none" stroke="url(#gold)" strokeWidth="1" opacity=".6" />
      {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.8 : 3} fill="url(#gold)" />)}
      <g stroke="url(#gold)" strokeWidth="1.2" opacity=".55">{rays.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} />)}</g>
      <g className="cover-deer"><Deer x={292} y={560} s={0.62} aura={0} antlers={end} head={-6} /></g>
      {[[150, 330, 5], [452, 346, 4], [180, 560, 3.5], [430, 560, 4], [300, 268, 4]].map(([x, y, r], i) => (
        <path key={i} className="tw" style={{ animationDelay: i * 0.7 + 's' }} d={`M${x} ${y - r * 2} Q${x} ${y} ${x + r * 2} ${y} Q${x} ${y} ${x} ${y + r * 2} Q${x} ${y} ${x - r * 2} ${y} Q${x} ${y} ${x} ${y - r * 2}Z`} fill="#fff3c2" />
      ))}

      </g>

      {!end ? (
        <>
          <path d="M170 742 H430" stroke="url(#gold)" strokeWidth="1.4" />
          <circle cx="300" cy="742" r="5" fill="url(#gold)" />
          <text x="300" y="790" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="17" letterSpacing="7" fill="#e8c068">A STORY IN SIX CHAPTERS</text>
        </>
      ) : (
        <>
          <path d="M170 700 H430" stroke="url(#gold)" strokeWidth="1.4" />
          <circle cx="300" cy="700" r="5" fill="url(#gold)" />
          <text x="300" y="752" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="17" letterSpacing="8" fill="#e8c068">FOR</text>
          <text x="300" y="800" textAnchor="middle" fontFamily="'Great Vibes', cursive" fontSize="58" fill="url(#gold)">{HER_NAME}</text>
        </>
      )}
    </svg>
  )
}

export function CoverBack() {
  const u = useId().replace(/:/g, '')
  return (
    <svg className="cover-svg" viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={u + 'bg'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0c1738" /><stop offset="1" stopColor="#060c22" /></linearGradient>
        <pattern id={u + 'p'} width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 22 L32 28 L38 30 L32 32 L30 38 L28 32 L22 30 L28 28Z" fill="#e8c068" opacity=".35" /></pattern>
      </defs>
      <rect width="600" height="860" fill={`url(#${u}bg)`} />
      <rect width="600" height="860" fill={`url(#${u}p)`} />
      <rect x="30" y="30" width="540" height="800" fill="none" stroke="#c9a24d" strokeWidth="2" opacity=".6" />
    </svg>
  )
}
