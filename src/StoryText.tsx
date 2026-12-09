import { useEffect, useMemo, useRef } from 'react'

const SPEED = 24

export function StoryText({ text, skip, onDone }: { text: string; skip: boolean; onDone: () => void }) {
  const big = text.startsWith('##')
  const raw = big ? text.slice(2) : text
  const parts = useMemo(
    () => raw.split(/(\*[^*]+\*)/).filter(Boolean).map((p) => (p.startsWith('*') ? { t: p.slice(1, -1), em: true } : { t: p, em: false })),
    [raw],
  )
  const total = raw.replace(/\*/g, '').length
  const cb = useRef(onDone)
  cb.current = onDone
  useEffect(() => {
    if (skip) { cb.current(); return }
    const id = window.setTimeout(() => cb.current(), total * SPEED + 450)
    return () => window.clearTimeout(id)
  }, [skip, total])

  let idx = 0
  const nodes = parts.map((p, pi) => (
    <span key={pi} className={p.em ? 'em' : ''}>
      {p.t.split(/(\s+)/).map((w, wi) =>
        /^\s+$/.test(w) ? ' ' : (
          <span className="w" key={wi}>
            {[...w].map((c, ci) => <span key={ci} className="ch" style={{ ['--i' as string]: idx++ }}>{c}</span>)}
          </span>
        ),
      )}
    </span>
  ))
  return (
    <p className={'story-p' + (big ? ' story-name' : '') + (skip ? ' instant' : '')} aria-label={raw}>
      {nodes}
    </p>
  )
}
