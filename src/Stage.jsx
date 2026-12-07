import { useEffect, useState } from 'react'

// The scene is drawn on a fixed 1600 x 900 stage and scaled to the window.
// Desktop: fit the whole stage. Portrait phones: fill the height and crop the
// sides, so the cake and the people in the middle stay large.
export const STAGE_W = 1600
export const STAGE_H = 900

function useScale() {
  const calc = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    return vw < vh ? vh / STAGE_H : Math.min(vw / STAGE_W, vh / STAGE_H)
  }
  const [scale, setScale] = useState(calc)
  useEffect(() => {
    const on = () => setScale(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return scale
}

export default function Stage({ children, stageRef }) {
  const scale = useScale()
  return (
    <div className="viewport">
      <div
        ref={stageRef}
        className="stage"
        style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}
