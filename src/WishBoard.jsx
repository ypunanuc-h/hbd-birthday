import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { PhotoScene, wishList, today, FRAMES } from './GroupPhoto.jsx'

// "อ่านคำอวยพร": every wish as its own little polaroid, pinned to sheets.
// Each sheet opens with the group shot (BDG in the crown), then up to 8 wishes;
// the grid fits the count (2, 2x2, 3x2, 4x2 or 3x3 cells; a short last row is centred) and more wishes go on to
// more sheets. "เซฟเป็นรูป" saves every sheet as a PNG. A click anywhere outside
// the buttons goes back to the cake.
const PER_PAGE = 8
const CELL_W = 420
const CELL_H = 500
const GAP = 44
const PAD = 70
const HEAD = 170
const TILT = [-2.2, 1.6, -1.2, 2.4, -1.8, 1.1, -2.6, 1.9, -0.8]
const TINT = ['#fde8ee', '#e6f2fb', '#fff3d4', '#e5f4e6', '#efe8fa']

const gridFor = (cells) => (cells <= 2 ? [2, 1] : cells <= 4 ? [2, 2] : cells <= 6 ? [3, 2] : cells <= 8 ? [4, 2] : [3, 3])
const sizeFor = (len) => (len < 50 ? 32 : len < 100 ? 27 : len < 170 ? 23 : len < 260 ? 20 : 17)

// one polaroid: the group shot (w = null) or a wish
function Cell({ w, birthday, messages, frame, tilt, tint, onClick }) {
  return (
    <div className={`wb-cell frame-${frame}`} style={{ transform: `rotate(${tilt}deg)` }} onClick={onClick}>
      {w ? (
        <>
          <div className="wb-square wb-text" style={{ background: tint, fontSize: sizeFor(w.text.length) }}><p>{w.text}</p></div>
          <div className="wb-cap"><span className="wb-icon">{w.icon}</span><b>{w.from}</b></div>
        </>
      ) : (
        <>
          <div className="wb-square wb-photo"><div className="wb-scene"><PhotoScene birthday={birthday} messages={messages} /></div></div>
          <div className="wb-cap"><b>Happy Birthday {birthday.nickname}</b></div>
        </>
      )}
    </div>
  )
}

export default function WishBoard({ birthday, messages, onBack }) {
  const wishes = wishList(birthday, messages)
  const pages = []
  for (let i = 0; i < wishes.length; i += PER_PAGE) pages.push(wishes.slice(i, i + PER_PAGE))
  if (!pages.length) pages.push([])
  const dims = pages.map((p) => {
    const [cols, rows] = gridFor(p.length + 1)
    return { cols, rows, w: PAD * 2 + cols * CELL_W + (cols - 1) * GAP, h: HEAD + PAD + rows * CELL_H + (rows - 1) * GAP }
  })
  const [page, setPage] = useState(0)
  const [frame, setFrame] = useState('classic')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(null) // a card tapped to read it up close
  const refs = useRef([])
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  const d = dims[page]
  const view = Math.min((vp.w - 24) / d.w, (vp.h - 190) / d.h)

  const save = async () => {
    setBusy(true)
    setFailed(false)
    try {
      for (let i = 0; i < pages.length; i++) {
        const opts = { width: dims[i].w, height: dims[i].h, pixelRatio: 1, cacheBust: true, style: { opacity: '1' } }
        const node = refs.current[i]
        const url = await toPng(node, opts).catch(() => toPng(node, { ...opts, skipFonts: true }))
        const a = document.createElement('a')
        a.href = url
        a.download = pages.length > 1 ? `HBD-${birthday.nickname}-wishes-${i + 1}.png` : `HBD-${birthday.nickname}-wishes.png`
        document.body.appendChild(a)
        a.click()
        a.remove()
        await new Promise((r) => setTimeout(r, 400))
      }
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }
  const stop = (e) => e.stopPropagation()

  return (
    <div className="gp-modal wb-modal no-capture" role="dialog" aria-label="คำอวยพรจากเพื่อนๆ" onClick={onBack}>
      <div className="wb-holder" style={{ width: d.w * view, height: d.h * view }}>
        <div className="wb-scale" style={{ transform: `scale(${view})` }}>
          {pages.map((p, pi) => {
            const { cols, w, h } = dims[pi]
            return (
              <div key={pi} ref={(el) => (refs.current[pi] = el)} className="wb-sheet"
                style={{ width: w, height: h, opacity: pi === page ? 1 : 0, pointerEvents: pi === page ? 'auto' : 'none' }}>
                <div className="wb-head">
                  <div className="wb-title">คำอวยพรถึง {birthday.nickname} 🎂</div>
                  <div className="wb-sub">{today()}{pages.length > 1 && ` · แผ่น ${pi + 1}/${pages.length}`}</div>
                </div>
                <div className="wb-grid" style={{ width: cols * CELL_W + (cols - 1) * GAP }}>
                  {[null, ...p].map((w, i) => (
                    <Cell key={i} w={w} birthday={birthday} messages={messages} frame={frame} tilt={TILT[i % TILT.length]}
                      tint={TINT[(pi * PER_PAGE + i) % TINT.length]} onClick={(e) => { e.stopPropagation(); setZoom({ w, tint: TINT[(pi * PER_PAGE + i) % TINT.length] }) }} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="gp-frames" role="radiogroup" aria-label="เลือกกรอบ" onClick={stop}>
        {FRAMES.map((f) => (
          <button key={f.id} role="radio" aria-checked={frame === f.id} className={frame === f.id ? 'on' : ''} onClick={() => setFrame(f.id)}>
            <i style={{ background: f.swatch }} />{f.label}
          </button>
        ))}
      </div>
      <div className="gp-bar" onClick={stop}>
        {pages.length > 1 && <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} aria-label="แผ่นก่อนหน้า">‹</button>}
        {pages.length > 1 && <span className="wb-count">{page + 1}/{pages.length}</span>}
        {pages.length > 1 && <button onClick={() => setPage((p) => Math.min(pages.length - 1, p + 1))} disabled={page === pages.length - 1} aria-label="แผ่นถัดไป">›</button>}
        <button className="gp-shoot" onClick={save} disabled={busy}>💾 {busy ? 'กำลังเซฟ…' : pages.length > 1 ? `เซฟเป็นรูป (${pages.length} ไฟล์)` : 'เซฟเป็นรูป'}</button>
        <button onClick={onBack}>← กลับไปที่เค้ก</button>
        {failed && <span className="gp-note">เซฟไม่สำเร็จ ลองแคปหน้าจอแทนได้</span>}
      </div>
      <div className="wb-hint">แตะการ์ดเพื่อดูใกล้ๆ · แตะที่ว่างเพื่อปิด</div>
      {zoom && (
        <div className="wb-zoom" onClick={(e) => { e.stopPropagation(); setZoom(null) }}>
          <div style={{ transform: `translate(-50%, -50%) scale(${Math.min((vp.w - 40) / CELL_W, (vp.h - 80) / CELL_H, 1.6)})` }}>
            <Cell w={zoom.w} birthday={birthday} messages={messages} frame={frame} tilt={0} tint={zoom.tint} />
          </div>
        </div>
      )}
    </div>
  )
}
