import { useEffect, useState } from 'react'

// The scene is drawn on a fixed 1600 x 900 stage and scaled to the window.
// Desktop: fit the whole stage. Portrait phones: fill the height and crop the
// sides, so the cake and the people in the middle stay large. On phones the
// stage can pan sideways (focusX) to keep the action in view.
// The stage sets CSS variables for the part that is actually visible, in stage
// px, so buttons can stay on screen: --vis-l / --vis-r (inset from the left and
// right edges), --vis-c (visible centre) and --vis-w (visible width).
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
  // pan so focusX is centred, without showing past the stage edges
  const shift = Math.max(-crop, Math.min(crop, STAGE_W / 2 - focusX))
  const visL = crop - shift
  return (
    <div className="viewport">
      <div
        ref={stageRef}
        className="stage"
        style={{
          width: STAGE_W, height: STAGE_H,
          transform: `translate(calc(-50% + ${(shift * scale).toFixed(1)}px), -50%) scale(${scale})`,
          '--vis-l': `${visL.toFixed(1)}px`, '--vis-r': `${(STAGE_W - visL - visW).toFixed(1)}px`,
          '--vis-c': `${(visL + visW / 2).toFixed(1)}px`, '--vis-w': `${visW.toFixed(1)}px`,
        }}
      >
        {children}
      </div>
    </div>
  )
}
