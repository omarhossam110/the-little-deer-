import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { Book, BookState } from './Book'
import { ChapterView } from './ChapterView'
import { Table } from './Table'
import { useMedia } from './hooks'
import { initAudio, isMuted, setMuted, sfx, startMusic } from './audio'
import necklace from './necklace.jpg'

const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '')
const dbgChapter = q.get('c') ? Math.max(1, Math.min(6, +q.get('c')!)) : 0
const dbgSpread = q.get('s') ? Math.max(0, Math.min(6, +q.get('s')!)) : -1
const dbgEnd = q.has('end')

export default function App() {
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<BookState>(dbgChapter || dbgSpread >= 0 ? 'open' : dbgEnd ? 'ended' : 'closed')
  const initialSpread = dbgChapter ? dbgChapter - 1 : dbgSpread >= 0 ? dbgSpread : dbgEnd ? 6 : 0
  const [spread, setSpread] = useState(initialSpread)
  const [completed, setCompleted] = useState<boolean[]>(() => Array.from({ length: 6 }, (_, i) => i < initialSpread))
  const [chapter, setChapter] = useState<{ i: number; x: number; y: number } | null>(
    dbgChapter ? { i: dbgChapter - 1, x: window.innerWidth / 2, y: window.innerHeight / 2 } : null,
  )
  const [muted, setMutedState] = useState(isMuted())
  const single = useMedia('(max-width: 860px), (max-aspect-ratio: 5/4)')
  const pending = useRef<number | null>(null)

  useEffect(() => {
    const fonts = ['600 40px "Cinzel"', '400 40px "Cinzel"', '500 20px "Cormorant Garamond"', 'italic 500 20px "Cormorant Garamond"', '600 20px "Cormorant Garamond"', '400 40px "Great Vibes"', '500 20px "Dancing Script"']
    const img = new Image(); img.src = necklace
    const imgDone = new Promise<void>((r) => { img.onload = () => r(); img.onerror = () => r() })
    const fontsDone = Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => null)))
    const min = new Promise<void>((r) => setTimeout(r, 1000))
    const cap = new Promise<void>((r) => setTimeout(r, 5000))
    Promise.race([Promise.all([fontsDone, imgDone, min]), cap]).then(() => setReady(true))
  }, [])

  const open = useCallback(() => { initAudio(); startMusic(); sfx.open(); setState('open') }, [])
  const onNav = useCallback((d: number) => {
    setSpread((s) => {
      const t = s + d
      if (t < 0 || t > 6) return s
      if (d > 0 && !(s < 6 && completed[s])) return s
      return t
    })
  }, [completed])
  const onEnter = useCallback((i: number, x: number, y: number) => { initAudio(); setChapter({ i, x, y }) }, [])
  const onExit = useCallback((done: boolean) => {
    setChapter((c) => {
      if (c && done) {
        setCompleted((a) => a.map((v, k) => (k === c.i ? true : v)))
        pending.current = c.i + 1
      }
      return null
    })
  }, [])
  const afterExit = useCallback(() => {
    if (pending.current !== null) {
      const t = pending.current; pending.current = null
      setTimeout(() => setSpread(t), 700)
    }
  }, [])
  const toggleMute = () => { const m = !muted; setMuted(m); setMutedState(m) }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Table paused={!!chapter} />
        <Book
          state={state} spread={spread} completed={completed} single={single} diving={!!chapter}
          onOpen={open} onNav={onNav} onEnter={onEnter}
          onClose={() => { sfx.open(); setState('ended') }}
          onRestart={() => { setState('closed'); setSpread(0) }}
        />
        <AnimatePresence onExitComplete={afterExit}>
          {chapter && <ChapterView key={chapter.i} index={chapter.i} origin={{ x: chapter.x, y: chapter.y }} onExit={onExit} />}
        </AnimatePresence>
        <button className="mute" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted}>
          {muted ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M22 9l-6 6M16 9l6 6" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" /></svg>
          )}
        </button>
        <div className={'loading' + (ready ? ' gone' : '')} aria-hidden={ready}>
          <div className="loading-star">✦</div>
          <div className="loading-text">Preparing the story…</div>
        </div>
      </div>
    </MotionConfig>
  )
}
