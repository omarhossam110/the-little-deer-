import { MouseEvent } from 'react'
import { Deer } from './Deer'
import { Hill, Moon, Sky, THEMES, Trees, Ground, useUid, rng } from './art'
import { CHAPTERS } from './story'
import { LETTER } from './config'
import necklace from './necklace.jpg'

export function Flourish() {
  return (
    <svg className="flourish" viewBox="0 0 240 24" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        <path d="M10 12 H96" /><path d="M144 12 H230" />
        <path d="M96 12 C104 2 112 2 120 12 C128 22 136 22 144 12" />
      </g>
      <path d="M120 5 L123 12 L120 19 L117 12Z" fill="currentColor" />
    </svg>
  )
}

/* little illustration inside each portal – never reveals the name */
export function ThumbArt({ i }: { i: number }) {
  const u = useUid()
  const t = THEMES[i]
  const seed = 17 + i * 101
  const W = 1000
  const star = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`
  const cons: [number, number][] = [[270, 400], [340, 300], [430, 350], [520, 240], [620, 320], [700, 270], [770, 380]]
  const lanterns = [[360, 380], [500, 300], [640, 390]]
  return (
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={u + 'g'}><stop offset="0" stopColor="#ffe9a8" stopOpacity=".95" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
        <radialGradient id={u + 'w'} cx=".5" cy=".7" r=".8"><stop offset="0" stopColor="#9a6428" /><stop offset=".5" stopColor="#40260f" /><stop offset="1" stopColor="#140a05" /></radialGradient>
      </defs>
      {i < 5 ? (
        <>
          <Sky W={W} t={t} seed={seed} />
          {t.hills.map((h, k) => <Hill key={k} W={W} c={h.c} base={h.base} amp={h.amp} seed={seed + k * 7} />)}
          {t.trees.map((s, k) => <Trees key={k} W={W} spec={s} seed={seed + 31 * (k + 1)} />)}
          {t.moon?.front && <Moon W={W} t={t} />}
          <Ground W={W} t={t} />
        </>
      ) : (
        <>
          <rect width="1000" height="1000" fill={`url(#${u}w)`} />
          {Array.from({ length: 14 }, (_, k) => { const R = rng(k + 3); return <circle key={k} cx={100 + R() * 800} cy={150 + R() * 500} r={2 + R() * 3} fill="#fff1c0" /> })}
          <ellipse cx="500" cy="900" rx="320" ry="70" fill="#34431f" />
        </>
      )}
      {i === 0 && lanterns.map(([x, y], k) => (
        <g key={k}>
          <line x1={x} y1="0" x2={x} y2={y - 40} stroke="#2b3a66" strokeWidth="4" />
          <circle cx={x} cy={y} r="120" fill={`url(#${u}g)`} />
          <rect x={x - 26} y={y - 40} width="52" height="80" rx="10" fill="#ffd681" stroke="#c9a24d" strokeWidth="4" />
        </g>
      ))}
      {i === 1 && (
        <g>
          <path d="M240 880 C380 800 420 720 520 640 S700 480 760 380" fill="none" stroke="#ffe9a8" strokeWidth="14" strokeLinecap="round" opacity=".7" />
          <circle cx="780" cy="330" r="90" fill={`url(#${u}g)`} /><path d={star(780, 330, 34)} fill="#fff" />
        </g>
      )}
      {i === 2 && (
        <g>
          <path d="M-20 700 Q300 670 600 700 T1020 690 L1020 840 Q700 870 400 850 T-20 860Z" fill="#7fb0e0" opacity=".85" />
          {[[260, 740], [520, 770], [760, 730]].map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx={60 + k * 8} ry="18" fill="none" stroke="#e6f3ff" strokeWidth="4" />)}
        </g>
      )}
      {i === 3 && [[330, 330], [450, 270], [570, 270], [690, 330]].map(([x, y], k) => (
        <g key={k}><circle cx={x} cy={y} r="80" fill={`url(#${u}g)`} /><circle cx={x} cy={y} r="34" fill="rgba(255,226,150,.25)" stroke="#ffe3a0" strokeWidth="4" /></g>
      ))}
      {i === 4 && (
        <g>
          <path d={'M' + cons.map((c) => c.join(' ')).join(' L')} fill="none" stroke="#fff3c2" strokeWidth="4" opacity=".8" />
          {cons.map(([x, y], k) => <g key={k}><circle cx={x} cy={y} r="40" fill={`url(#${u}g)`} /><path d={star(x, y, 20)} fill="#fff" /></g>)}
        </g>
      )}
      {i === 5 && (
        <g transform="translate(500 800)">
          <circle cy="-130" r="260" fill={`url(#${u}g)`} />
          <rect x="-116" y="-108" width="232" height="108" rx="9" fill="#6b4220" stroke="#2a1608" strokeWidth="4" />
          <ellipse cy="-106" rx="104" ry="18" fill="#fff4c8" />
          <rect x="-74" y="-108" width="18" height="108" fill="#c9a24d" /><rect x="56" y="-108" width="18" height="108" fill="#c9a24d" />
        </g>
      )}
      <Deer x={i === 5 ? 250 : 500} y={915} s={1.1} head={i === 2 ? 30 : -8} aura={0.6} antlers={i >= 4} />
    </svg>
  )
}

type CH = { i: number; done: boolean; interactive: boolean; onEnter: (i: number, x: number, y: number) => void; onTurn: () => void }

function Portal({ i, done, interactive, onEnter }: Omit<CH, 'onTurn'>) {
  const inner = (
    <>
      <span className="portal-art"><ThumbArt i={i} /></span>
      <span className="portal-ring" />
      <span className="portal-shine" />
      {done && <span className="portal-seal">✦</span>}
    </>
  )
  if (!interactive) return <div className={'portal' + (done ? ' done' : '')}>{inner}</div>
  return (
    <button className={'portal' + (done ? ' done' : '')} aria-label={`Enter chapter ${CHAPTERS[i].n}: ${CHAPTERS[i].title}`}
      onClick={(e: MouseEvent<HTMLButtonElement>) => { const r = e.currentTarget.getBoundingClientRect(); onEnter(i, r.left + r.width / 2, r.top + r.height / 2) }}>
      {inner}
    </button>
  )
}

export function ChapterLeft({ i }: { i: number }) {
  const c = CHAPTERS[i]
  return (
    <div className="pg pg-left">
      <svg className="wm" viewBox="0 0 300 330" aria-hidden><Deer x={150} y={320} s={0.95} tone="ink" aura={0} /></svg>
      <div className="pg-center">
        <div className="eyebrow">Chapter</div>
        <div className="numeral">{c.n}</div>
        <Flourish />
        <h2 className="ctitle">{c.title}</h2>
        <p className="epi">{c.epigraph}</p>
      </div>
      <div className="folio">✦ {i + 1} ✦</div>
    </div>
  )
}

export function ChapterRight(p: CH) {
  return (
    <div className="pg pg-right">
      <div className="pg-center">
        <Portal {...p} />
        <div className="portal-label">{p.done ? 'The chapter is complete' : 'Touch the picture to enter'}</div>
        {p.done && p.interactive && <button className="turn-btn" onClick={p.onTurn}>Turn the page <span>›</span></button>}
      </div>
    </div>
  )
}

export function ChapterSingle(p: CH) {
  const c = CHAPTERS[p.i]
  return (
    <div className="pg pg-single">
      <div className="pg-center">
        <div className="eyebrow">Chapter {c.n}</div>
        <h2 className="ctitle">{c.title}</h2>
        <Flourish />
        <p className="epi">{c.epigraph}</p>
        <Portal {...p} />
        <div className="portal-label">{p.done ? 'The chapter is complete' : 'Touch the picture to enter'}</div>
        {p.done && p.interactive && <button className="turn-btn" onClick={p.onTurn}>Turn the page <span>›</span></button>}
      </div>
    </div>
  )
}

function Photo() {
  return (
    <div className="photo-ring">
      <img src={necklace} alt="The deer necklace" draggable={false} />
    </div>
  )
}

export function LetterLeft() {
  return (
    <div className="pg pg-left">
      <div className="pg-center">
        <div className="eyebrow">The treasure</div>
        <Photo />
        <Flourish />
        <p className="epi script">found at last</p>
      </div>
      <div className="folio">✦ ✦ ✦</div>
    </div>
  )
}

function Letter({ animate }: { animate: boolean }) {
  const paras = LETTER.trim().split(/\n\s*\n/)
  return (
    <div className="letter">
      {paras.map((p, k) => (
        <p key={k} className={animate ? 'lp in' : 'lp'} style={{ ['--k' as string]: k }}>{p}</p>
      ))}
    </div>
  )
}

export function LetterRight({ interactive, onClose }: { interactive: boolean; onClose: () => void }) {
  return (
    <div className="pg pg-right letter-pg">
      <Letter animate={interactive} />
      {interactive && <button className="close-btn" onClick={onClose}>Close the book</button>}
    </div>
  )
}

export function LetterSingle({ interactive, onClose }: { interactive: boolean; onClose: () => void }) {
  return (
    <div className="pg pg-single letter-pg">
      <div className="mini-photo"><Photo /></div>
      <Letter animate={interactive} />
      {interactive && <button className="close-btn" onClick={onClose}>Close the book</button>}
    </div>
  )
}
