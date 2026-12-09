import { Particles } from './Particles'

function Candle({ cls }: { cls: string }) {
  return (
    <div className={'candle ' + cls} aria-hidden>
      <div className="candle-glow" />
      <svg viewBox="0 0 60 150" width="100%" height="100%">
        <defs>
          <linearGradient id={'wax' + cls} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d9c7a0" /><stop offset=".5" stopColor="#fff3d4" /><stop offset="1" stopColor="#c8b088" /></linearGradient>
          <radialGradient id={'fl' + cls} cx=".5" cy=".7" r=".6"><stop offset="0" stopColor="#fffbe8" /><stop offset=".45" stopColor="#ffd070" /><stop offset="1" stopColor="#ff9a2a" stopOpacity="0" /></radialGradient>
        </defs>
        <rect x="14" y="62" width="32" height="84" rx="4" fill={`url(#wax${cls})`} />
        <ellipse cx="30" cy="62" rx="16" ry="5" fill="#fff3d4" />
        <path d="M30 50 L30 62" stroke="#3a2a1c" strokeWidth="2" />
        <g className="flame-flick" style={{ transformOrigin: '30px 56px' }}>
          <path d="M30 6 C 40 24 42 40 30 56 C 18 40 20 24 30 6Z" fill={`url(#fl${cls})`} />
          <path d="M30 26 C 35 36 35 46 30 54 C 25 46 25 36 30 26Z" fill="#fffbe8" opacity=".9" />
        </g>
      </svg>
    </div>
  )
}

export function Table({ paused }: { paused: boolean }) {
  return (
    <div className="table" aria-hidden>
      <div className="table-wood" />
      <Candle cls="c1" />
      <Candle cls="c2" />
      <Particles mode="dust" colors={['#ffd9a0', '#ffc070']} count={26} size={0.8} speed={0.6} paused={paused} />
      <div className="vignette" />
    </div>
  )
}
