import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { RoomBack } from './Room.jsx'
import Person from './Person.jsx'
import * as F from './fitwheyFigure.js'
import { usePortrait } from './Stage.jsx'

// Fitwhey anniversary finale: the camera swings round to the birthday figure
// (head = round Fitwhey logo). "เบ่งกล้าม" plays the flex: the camera pushes onto
// the viewer's left bicep (วันเกิด / Fitwhey), pans to the right one (โคตร /
// รักครับ), pulls back, and only then the sale text comes in, ending on
// SUPERBD2026. On a portrait phone the sale text sits above and below the figure.
// Built on a 1920x1080 world shown at the page's 1600x900 stage size.

const LOGO = `${import.meta.env.BASE_URL}fitwhey-logo.png`
const clamp01 = (x) => Math.max(0, Math.min(1, x))
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const lerp = (a, b, k) => a + (b - a) * k
const eo = (x) => 1 - (1 - x) ** 3
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
const eox = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x))
const eob = (x, o = 1.4) => 1 + (o + 1) * (x - 1) ** 3 + o * (x - 1) ** 2

const PULLED_BACK = 7.4 // the camera has pulled back to the whole figure
const FLEX_END = 8.4 // SUPERBD2026 shows
const [RX, RY] = F.wordSpot('r')
const [LX, LY] = F.wordSpot('l')
// Left bicep first (viewer's left), then the right one, then pull back.
// Portrait phones see a narrow slice, so they zoom less and pull back further.
const flexCam = (portrait) => {
  const zw = portrait ? 2.1 : 2.6
  return [
    { t: 0, cx: 960, cy: 560, z: 1 },
    { t: 1.5, cx: 960, cy: 545, z: 1.04 },
    { t: 2.5, cx: LX, cy: LY, z: zw },
    { t: 4.0, cx: LX, cy: LY, z: zw + 0.05 },
    { t: 5.0, cx: RX, cy: RY, z: zw },
    { t: 6.4, cx: RX, cy: RY, z: zw + 0.05 },
    portrait ? { t: PULLED_BACK, cx: 960, cy: 700, z: 0.5 } : { t: PULLED_BACK, cx: 960, cy: 470, z: 1.22 },
  ]
}
function camAt(keys, t) {
  if (t <= keys[0].t) return keys[0]
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const a = keys[i - 1], b = keys[i], k = eio((t - a.t) / (b.t - a.t))
      return { cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), z: lerp(a.z, b.z, k) }
    }
  }
  return keys[keys.length - 1]
}
const camCss = ({ cx, cy, z }) => `translate(${(960 - cx * z).toFixed(1)}px, ${(540 - cy * z).toFixed(1)}px) scale(${z.toFixed(4)})`

// Sale text on the red backdrop (world coords, 1920x1080), kept clear of the
// figure (about x 620..1300, y 50..1110 with the hat): either side on a wide
// screen, above and below on a portrait phone.
const PROMOS = {
  wide: [
    { x: 400, y: 300, w: 350, lines: ['ลดแบบ', 'จัดหนัก'], cls: 'fw-promo-l' },
    { x: 1520, y: 300, w: 350, lines: ['ไลฟ์ Tiktok', '10.00-24.00'], cls: 'fw-promo-r' },
  ],
  portrait: [
    { x: 960, y: -190, w: 820, lines: ['ลดแบบจัดหนัก'], cls: 'fw-promo-l' },
    { x: 960, y: 1140, w: 680, lines: ['ไลฟ์ Tiktok', '10.00-24.00'], cls: 'fw-promo-r' },
  ],
}

const FRIENDS = [
  { x: 60, y: 300, size: 300, seed: 21, hat: '#a9d8e8' },
  { x: 250, y: 330, size: 270, seed: 22 },
  { x: 1120, y: 330, size: 270, seed: 23, hat: '#fbd78b' },
  { x: 1300, y: 300, size: 300, seed: 24, hat: '#f6b8c8' },
]

export default function FitwheyFinale({ onBack, onDone, auto = false, theme }) {
  const portrait = usePortrait()
  const promos = PROMOS[portrait ? 'portrait' : 'wide']
  const camKeys = useRef(flexCam(portrait))
  camKeys.current = flexCam(portrait)
  const figRef = useRef(null)
  const camRef = useRef(null)
  const redRef = useRef(null)
  const promoRef = useRef([])
  const friendsRef = useRef([])
  const B = useRef(null)
  const enterAt = useRef(performance.now())
  const flexAt = useRef(null)
  const [phase, setPhase] = useState('enter') // enter -> flex -> done

  useLayoutEffect(() => {
    figRef.current.innerHTML = F.markup('fw')
    B.current = F.bind(figRef.current, 'fw', LOGO)
  }, [])

  // keep each promo line inside its column (again when the phone turns)
  useLayoutEffect(() => {
    promoRef.current.forEach((col, i) => col?.querySelectorAll('.fw-promo-line').forEach((el) => {
      el.style.fontSize = ''
      const k = Math.min(1, promos[i].w / el.scrollWidth)
      el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * k).toFixed(1)}px`
    }))
  }, [portrait])

  useEffect(() => {
    let raf
    const loop = (now) => {
      const te = (now - enterAt.current) / 1000
      const tf = flexAt.current === null ? -1 : (now - flexAt.current) / 1000
      const b = B.current
      // camera: swing round on entry, then the flex moves
      const enter = { cx: lerp(1760, 960, eox(seg(te, 0, 0.6))), cy: 560, z: lerp(1.12, 1, eox(seg(te, 0, 0.6))) }
      camRef.current.style.transform = camCss(tf < 0 ? enter : camAt(camKeys.current, tf))
      // arms and biceps
      const t = Math.max(0, tf)
      const k = tf < 0 ? 0 : t < 0.5 ? -0.06 * eo(seg(t, 0.25, 0.5)) : lerp(-0.06, 1, eob(seg(t, 0.5, 1.1), 1.6))
      const pump = 0.1 * Math.max(0, Math.sin((2 * Math.PI * (t - 3)) / 1.1)) * seg(t, 3, 3.3)
      const bulge = tf < 0 ? 0 : eob(seg(t, 0.85, 1.35), 1.5) + pump
      const { a, cy } = F.pose(b, k, bulge)
      // left bicep's words pop first, then the right's
      F.placeWords(b, a, cy, tf < 0 ? 0 : eob(seg(t, 4.7, 5.25), 1.7), tf < 0 ? 0 : eob(seg(t, 2.2, 2.75), 1.7))
      const dip = seg(t, 0.25, 0.5) - seg(t, 0.5, 0.75), land = seg(t, 1.05, 1.2) - seg(t, 1.2, 1.45)
      const sy = 1 - 0.03 * dip + 0.02 * land + 0.012 * Math.sin((2 * Math.PI * te) / 3)
      figRef.current.style.transform = `scale(${(2 - sy).toFixed(4)}, ${sy.toFixed(4)})`
      b.head.style.transform = `rotate(${(2.5 * Math.sin(te * 1.6) * (1 - seg(t, 0.4, 1))).toFixed(2)}deg)`
      b.hat.style.transform = `rotate(${(-9 + 3 * Math.sin(te * 1.6 + 0.4)).toFixed(2)}deg)`
      redRef.current.style.opacity = tf < 0 ? 0 : (0.86 * eo(seg(t, 0.6, 1.2))).toFixed(3)
      promoRef.current.forEach((el, i) => {
        if (!el) return
        // only once the camera has pulled back
        const p = tf < 0 ? 0 : eob(seg(t, PULLED_BACK - 0.3 + i * 0.3, PULLED_BACK + 0.3 + i * 0.3), 1.4)
        el.style.opacity = Math.min(1, p * 1.5).toFixed(3)
        el.style.transform = `translateX(-50%) translateY(${((1 - p) * 60).toFixed(1)}px) scale(${(0.8 + 0.2 * p).toFixed(3)})`
      })
      friendsRef.current.forEach((el, i) => {
        if (el) el.style.transform = `translateY(${(-16 * Math.abs(Math.sin((Math.PI * (te + i * 0.17)) / 0.6))).toFixed(1)}px)`
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const flex = () => {
    flexAt.current = performance.now()
    setPhase('flex')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { setPhase('done'); onDone?.() }, FLEX_END * 1000)
  }
  // autoplay: flex by itself shortly after the camera turns round
  useEffect(() => {
    if (!auto) return
    const t = setTimeout(flex, 1400)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={portrait ? 'fw-finale portrait' : 'fw-finale'}>
      <div className="fw-world">
        <div className="fw-cam" ref={camRef}>
          <div className="fw-back">
            <RoomBack theme={theme} />
            {FRIENDS.map((p, i) => (
              <div key={i} className="crowd fw-friend" ref={(el) => (friendsRef.current[i] = el)} style={{ left: p.x, top: p.y }}>
                <Person seed={p.seed} size={p.size} hat={p.hat} arms="up" />
              </div>
            ))}
            <div className="ambient" />
          </div>
          <div className="fw-veil" />
          <div className="fw-red" ref={redRef} />
          {promos.map((p, i) => (
            <div key={`${portrait}-${i}`} className={`fw-promo ${p.cls}`} ref={(el) => (promoRef.current[i] = el)} style={{ left: p.x, top: p.y, width: p.w }}>
              {p.lines.map((l) => <div key={l} className="fw-promo-line">{l}</div>)}
            </div>
          ))}
          <div className="fw-figure" ref={figRef} />
        </div>
      </div>

      <button className="fw-back-btn" onClick={onBack}>← กลับไปที่โต๊ะ</button>
      {phase === 'enter' && !auto && <button className="fw-btn" onClick={flex}>💪 เบ่งกล้าม</button>}
      {phase === 'done' && <div className="fw-super">SUPERBD2026</div>}
    </div>
  )
}
