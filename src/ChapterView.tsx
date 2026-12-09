import { ComponentType, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CHAPTERS } from './story'
import { StoryText } from './StoryText'
import { Particles, ParticlesHandle } from './Particles'
import { useMedia, useSize } from './hooks'
import { sfx } from './audio'
import type { SceneProps } from './scenes/util'
import Scene1 from './scenes/Scene1'
import Scene2 from './scenes/Scene2'
import Scene3 from './scenes/Scene3'
import Scene4 from './scenes/Scene4'
import Scene5 from './scenes/Scene5'
import Scene6 from './scenes/Scene6'

const SCENES: ComponentType<SceneProps>[] = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6]
const FX_COLORS: string[][] = [
  ['#ffe9a8', '#ffd27a'], ['#fff1c0', '#cfd8ff'], ['#cfe6ff', '#bfe0ff', '#fff6d6'],
  ['#ffe3a0', '#d9c8ff', '#fff'], ['#fff1c0', '#bcd0ff'], ['#ffe08a', '#fff1c0', '#ffd27a'],
]

type Props = { index: number; origin: { x: number; y: number }; onExit: (completed: boolean) => void }

export function ChapterView({ index, origin, onExit }: Props) {
  const ch = CHAPTERS[index]
  const Scene = SCENES[index]
  const wide = useMedia('(min-width: 900px) and (min-aspect-ratio: 5/4)')
  const stageRef = useRef<HTMLDivElement>(null)
  const fx = useRef<ParticlesHandle>(null)
  const { w, h } = useSize(stageRef)
  const [fxCount, setFxCount] = useState(30)
  const setFx = useCallback((n: number) => setFxCount(n), [])

  const items = useMemo(() => [...ch.before.map((t) => ({ k: 'p' as const, t })), { k: 'hint' as const, t: ch.hint }, ...ch.after.map((t) => ({ k: 'p' as const, t }))], [ch])
  const hintAt = ch.before.length
  const [i, setI] = useState(0)
  const [typed, setTyped] = useState(false)
  const [skip, setSkip] = useState(false)
  const [solved, setSolved] = useState(false)
  const item = items[i]
  const last = i === items.length - 1
  const phase: SceneProps['phase'] = i < hintAt ? 'before' : i === hintAt ? 'hint' : 'after'

  useEffect(() => { setTyped(false); setSkip(false) }, [i])

  // auto-advance into the interaction after the last "before" paragraph
  useEffect(() => {
    if (item.k === 'p' && typed && i === hintAt - 1) { const t = setTimeout(() => setI(hintAt), 1100); return () => clearTimeout(t) }
  }, [typed, i, item.k, hintAt])

  const onSolved = useCallback(() => {
    setSolved(true)
    setTimeout(() => setI((x) => (x === hintAt ? hintAt + 1 : x)), 1500)
  }, [hintAt])

  const advance = useCallback(() => {
    if (item.k !== 'p') return
    if (!typed) { setSkip(true); return }
    if (i === hintAt - 1) { setI(hintAt); return }
    if (!last) setI(i + 1)
  }, [item.k, typed, i, hintAt, last])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit(false)
      else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); advance() }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [advance, onExit])

  // soft parallax: pointer + idle sway, written as CSS variables
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tgt.x = ((e.clientX - r.left) / r.width - 0.5) * 2
      tgt.y = ((e.clientY - r.top) / r.height - 0.5) * 2
    }
    window.addEventListener('pointermove', move)
    const t0 = performance.now()
    let raf = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      const s = (t - t0) / 1000
      const tx = reduce ? 0 : tgt.x * 0.8 + Math.sin(s * 0.25) * 0.35
      const ty = reduce ? 0 : tgt.y * 0.6 + Math.cos(s * 0.2) * 0.25
      cur.x += (tx - cur.x) * 0.05; cur.y += (ty - cur.y) * 0.05
      el.style.setProperty('--px', cur.x.toFixed(3))
      el.style.setProperty('--py', cur.y.toFixed(3))
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move) }
  }, [])

  useEffect(() => { sfx.whoosh() }, [])

  const ready = w > 10 && h > 10
  const W = ready ? Math.max(480, Math.min(2400, Math.round((1000 * w) / h))) : 1000
  const cx = wide ? W * 0.64 : W / 2
  const R = Math.hypot(window.innerWidth, window.innerHeight) + 40

  return (
    <motion.div
      className="chapter"
      initial={{ clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }}
      animate={{ clipPath: `circle(${R}px at ${origin.x}px ${origin.y}px)`, transition: { duration: 1.5, ease: [0.65, 0, 0.35, 1] } }}
      exit={{ clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`, transition: { duration: 1.2, ease: [0.65, 0, 0.35, 1] } }}
    >
      <div className={'chapter-inner ' + (wide ? 'wide' : 'tall')}>
        <div className="stage" ref={stageRef}>
          {ready && <Scene W={W} wide={wide} cx={cx} phase={phase} solved={solved} onSolved={onSolved} fx={fx} setFx={setFx} />}
          <Particles ref={fx} colors={FX_COLORS[index]} count={fxCount} size={1.1} />
        </div>
        <button className="back" onClick={() => onExit(false)} aria-label="Back to the book">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          <span>Book</span>
        </button>
        <div className="panel" onClick={advance}>
          <div className="panel-meta">
            <span>Chapter {ch.n}</span>
            <span className="dots">{items.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</span>
          </div>
          <div className="panel-body">
            {item.k === 'p' ? (
              <StoryText key={i} text={item.t} skip={skip} onDone={() => setTyped(true)} />
            ) : (
              <p className="hint"><span className="hint-star">✦</span>{item.t}</p>
            )}
          </div>
          <div className="panel-foot">
            {item.k === 'p' && typed && !last && i !== hintAt - 1 && <span className="chev" aria-label="Continue">›</span>}
            {item.k === 'p' && typed && last && (
              <button className="gold-btn" onClick={(e) => { e.stopPropagation(); onExit(true) }}>Return to the book</button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
