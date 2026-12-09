import { ReactNode, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CoverBack, CoverFront } from './Cover'
import { ChapterLeft, ChapterRight, ChapterSingle, LetterLeft, LetterRight, LetterSingle } from './Pages'
import { sfx } from './audio'

export type BookState = 'closed' | 'open' | 'ended'

type Props = {
  state: BookState
  spread: number
  completed: boolean[]
  single: boolean
  diving: boolean
  onOpen: () => void
  onNav: (delta: number) => void
  onEnter: (i: number, x: number, y: number) => void
  onClose: () => void
  onRestart: () => void
}

export function Book({ state, spread, completed, single, diving, onOpen, onNav, onEnter, onClose, onRestart }: Props) {
  const [shown, setShown] = useState(spread)
  const [flip, setFlip] = useState<{ from: number; to: number } | null>(null)
  const sw = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (state === 'open' && !flip && spread !== shown) { setFlip({ from: shown, to: spread }); sfx.flip() }
  }, [state, spread, shown, flip])
  useEffect(() => { if (state === 'closed') { setShown(spread); setFlip(null) } }, [state, spread])

  const fwd = flip ? flip.to > flip.from : true
  const finish = () => { if (flip) { setShown(flip.to); setFlip(null) } }
  const canPrev = spread > 0 && !flip
  const canNext = spread < 6 && completed[spread] && !flip

  const left = (i: number) => (i === 6 ? <LetterLeft /> : <ChapterLeft i={i} />)
  const right = (i: number, live: boolean): ReactNode =>
    i === 6 ? <LetterRight interactive={live} onClose={onClose} /> : (
      <ChapterRight i={i} done={completed[i]} interactive={live} onEnter={onEnter} onTurn={() => onNav(1)} />
    )
  const one = (i: number, live: boolean): ReactNode =>
    i === 6 ? <LetterSingle interactive={live} onClose={onClose} /> : (
      <ChapterSingle i={i} done={completed[i]} interactive={live} onEnter={onEnter} onTurn={() => onNav(1)} />
    )

  const L = flip ? (fwd ? flip.from : flip.to) : shown
  const R = flip ? (fwd ? flip.to : flip.from) : shown
  const open = state === 'open'

  const pointerDown = (e: React.PointerEvent) => { sw.current = { x: e.clientX, y: e.clientY } }
  const pointerUp = (e: React.PointerEvent) => {
    const s = sw.current; sw.current = null
    if (!s || !open || flip) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && canNext) onNav(1)
      else if (dx > 0 && canPrev) onNav(-1)
    }
  }

  const cover = {
    closed: { rotateY: 0, transition: { duration: 1.5, ease: [0.5, 0.05, 0.25, 1] as const } },
    open: { rotateY: -172, transition: { duration: 1.6, ease: [0.5, 0.05, 0.25, 1] as const } },
  }

  return (
    <div className={`book-wrap ${diving ? 'diving' : ''}`}>
      <div className={`book ${state} ${single ? 'single' : ''}`}>
        <div className="board" />
        <div className="pages" onPointerDown={pointerDown} onPointerUp={pointerUp}>
          <div className={'spread' + (single ? ' one' : '')}>
            {single ? (
              <>
                <div className="page">{one(flip ? (fwd ? flip.to : flip.from) : shown, !flip && open)}</div>
                {flip && (
                  <motion.div className="leaf" key={flip.from + '-' + flip.to}
                    initial={{ rotateY: fwd ? 0 : -180 }} animate={{ rotateY: fwd ? -180 : 0 }}
                    transition={{ duration: 1.25, ease: [0.5, 0.05, 0.25, 1] }} onAnimationComplete={finish}>
                    <div className="face front"><div className="page">{one(fwd ? flip.from : flip.to, false)}</div><div className="shade" /></div>
                    <div className="face back"><div className="page blank" /></div>
                  </motion.div>
                )}
              </>
            ) : (
              <>
                <div className="page left">{left(L)}</div>
                <div className="page right">{right(R, !flip && open)}</div>
                {flip && (
                  <motion.div className="leaf" key={flip.from + '-' + flip.to}
                    initial={{ rotateY: fwd ? 0 : -180 }} animate={{ rotateY: fwd ? -180 : 0 }}
                    transition={{ duration: 1.3, ease: [0.5, 0.05, 0.25, 1] }} onAnimationComplete={finish}>
                    <div className="face front"><div className="page right">{right(fwd ? flip.from : flip.to, false)}</div><div className="shade" /></div>
                    <div className="face back"><div className="page left">{left(fwd ? flip.to : flip.from)}</div><div className="shade" /></div>
                  </motion.div>
                )}
                <div className="spine" />
              </>
            )}
          </div>
          {open && (
            <div className="pagenav">
              <button className="nav prev" disabled={!canPrev} onClick={() => onNav(-1)} aria-label="Previous page">‹</button>
              <button className={'nav next' + (canNext ? ' ready' : '')} disabled={!canNext} onClick={() => onNav(1)} aria-label="Next page">›</button>
            </div>
          )}
        </div>
        <motion.div className={'cover' + (open ? ' is-open' : '')} initial={false} animate={open ? 'open' : 'closed'} variants={cover}
          style={{ pointerEvents: state === 'closed' ? 'auto' : 'none' }} onClick={state === 'closed' ? onOpen : undefined}
          role={state === 'closed' ? 'button' : undefined} aria-label="Open the book">
          <div className="cover-face front"><CoverFront variant={state === 'ended' ? 'end' : 'front'} /><div className="cover-sheen" /></div>
          <div className="cover-face back"><CoverBack /></div>
        </motion.div>
      </div>
      {state === 'closed' && <button className="open-hint" onClick={onOpen}>Open the book</button>}
      {state === 'ended' && <button className="open-hint soft" onClick={onRestart}>Read it again</button>}
    </div>
  )
}
