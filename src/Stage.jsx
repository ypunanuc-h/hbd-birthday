import { useEffect, useRef, useState } from 'react'

// The scene is drawn on a fixed 1600 x 900 stage and scaled to the window.
// Desktop: fit the whole stage. Portrait phones: fill the height and crop the
// sides, so the cake and the people in the middle stay large. On phones the
// stage can pan sideways (focusX) to keep the action in view, and the person
// can drag it sideways too (say back to the middle after the hugs); the next
// focus change takes over again.
// The stage sets CSS variables for the part that is actually visible, in stage
// px, so buttons can stay on screen: --vis-l / --vis-r (inset from the left and
// right edges), --vis-c (visible centre) and --vis-w (visible width; --vis-wn
// is the same as a plain number).
export const STAGE_W = 1600
export const STAGE_H = 900

function useView() {
  const calc = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const portrait = vw < vh
    return { scale: portrait ? vh / STAGE_H : Math.min(vw / STAGE_W, vh / STAGE_H), vw, portrait }
  }
  const [view, setView] = useState(calc)
  useEffect(() => {
    const on = () => setView(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return view
}

export const usePortrait = () => useView().portrait

export default function Stage({ children, stageRef, focusX = STAGE_W / 2 }) {
  const { scale, vw } = useView()
  const visW = Math.min(STAGE_W, vw / scale)
  const crop = (STAGE_W - visW) / 2
  const clamp = (v) => Math.max(-crop, Math.min(crop, v))

  // drag offset in stage px; a new focus (the next hug, say) resets it
  const [drag, setDrag] = useState(0)
  const [dragging, setDragging] = useState(false)
  const ptr = useRef(null)
  const moved = useRef(false)
  useEffect(() => setDrag(0), [focusX])

  // pan so focusX is centred (plus any drag), without showing past the edges
  const base = clamp(STAGE_W / 2 - focusX)
  const shift = clamp(base + drag)
  const visL = crop - shift

  const down = (e) => {
    if (crop <= 0) return // the whole stage already shows
    ptr.current = { x: e.clientX, y: e.clientY, from: shift - base }
    moved.current = false
  }
  const move = (e) => {
    const p = ptr.current
    if (!p) return
    const dx = e.clientX - p.x
    if (!moved.current && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - p.y))) return
    moved.current = true
    setDragging(true)
    setDrag(clamp(base + p.from + dx / scale) - base)
  }
  const up = () => { ptr.current = null; setDragging(false) }
  // a drag is not a tap: don't let it press the button it ended on
  const clickCapture = (e) => { if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false } }

  return (
    <div className="viewport" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} onClickCapture={clickCapture}>
      <div
        ref={stageRef}
        className={dragging ? 'stage dragging' : 'stage'}
        style={{
          width: STAGE_W, height: STAGE_H,
          transform: `translate(calc(-50% + ${(shift * scale).toFixed(1)}px), -50%) scale(${scale})`,
          '--vis-l': `${visL.toFixed(1)}px`, '--vis-r': `${(STAGE_W - visL - visW).toFixed(1)}px`,
          '--vis-c': `${(visL + visW / 2).toFixed(1)}px`, '--vis-w': `${visW.toFixed(1)}px`,
          '--vis-wn': visW.toFixed(1), // same width as a plain number, for scale()
        }}
      >
        {children}
      </div>
    </div>
  )
}
