import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { RoomBack, Banner, TableTop } from './Room.jsx'
import Person from './Person.jsx'
import Cake from './Cake.jsx'

// "คำอวยพรจากเพื่อนๆ": the camera turns from the cake round to BDG, who stands
// behind the cake in a gold crown with friends squeezed in all around, like a
// photo-booth shot. The wishes (HR's letter and every friend's message) run
// along the bottom as one line of capsule-shaped notes, so they cover as few
// people as possible, and can be hidden. The shot is framed as a polaroid whose
// frame can be picked like in a photo booth; "ถ่ายรูป" saves the whole polaroid.
const PW = 1180 // polaroid
const PH = 1420
const S = 1080 // the square photo inside it
const TURN_S = 1.0

// friends around BDG: [left, top, size, seed, arms, hat]; back first
const HATS = ['#f6b8c8', '#bfe3f2', '#fde2a6', '#c9e8c5', '#ddd0f2']
const CROWD = [
  [20, 250, 190, 2, 'up', 0], [150, 236, 190, 5, 'down', null], [280, 250, 190, 8, 'up', 2],
  [610, 240, 190, 4, 'up', null], [740, 236, 190, 7, 'down', 1], [870, 250, 190, 1, 'up', 3],
  [330, 300, 210, 6, 'up', 4], [540, 296, 210, 3, 'up', null],
  [-50, 330, 240, 3, 'up', 4], [110, 310, 230, 6, 'open', null], [730, 310, 230, 9, 'up', 0], [880, 330, 240, 2, 'open', 2],
  [120, 400, 280, 4, 'up', 1], [680, 400, 280, 8, 'up', null],
]
const BDG = { left: 350, top: 330, size: 380 } // head: centre (100, 62) r 40 in the figure's 200-wide box

// polaroid frames to pick from, like a photo booth
export const FRAMES = [
  { id: 'classic', label: 'คลาสสิก', swatch: '#fffdf8' },
  { id: 'hearts', label: 'ชมพูหัวใจ', swatch: '#ffc9d8' },
  { id: 'pastel', label: 'พาสเทล', swatch: 'linear-gradient(135deg,#fde2ea,#e3f1fb,#fff3cf)' },
  { id: 'gold', label: 'ทองหรู', swatch: 'linear-gradient(135deg,#f9e7a6,#d9a940,#fbeab4)' },
  { id: 'kraft', label: 'คราฟท์', swatch: '#d8b88a' },
]
const STICKERS = {
  hearts: ['💗', '💕', '💖', '💗'],
  pastel: ['🎈', '🎉', '🎀', '🎈'],
  gold: ['✨', '⭐', '✨', '👑'],
  kraft: ['🌼', '🍃', '🌼', '🍃'],
}

// A soft clay-gold crown, worn rather than pasted on: the band bends round the
// head (lower edge curves down at the front), the side points lean away and
// narrow with the turn, the colours are the same matte pastels as the room, and
// a soft shadow falls on the head under it.
function Crown({ width }) {
  return (
    <svg className="gp-crown" width={width} height={(width * 130) / 170} viewBox="0 0 170 130" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="crownGold" x1="0" x2="1">
          <stop offset="0" stopColor="#c9a764" /><stop offset=".28" stopColor="#ecd39a" /><stop offset=".45" stopColor="#f8ebc8" />
          <stop offset=".7" stopColor="#e2c27f" /><stop offset="1" stopColor="#bf9a58" />
        </linearGradient>
        <linearGradient id="crownBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6e6bd" /><stop offset="1" stopColor="#d2b06c" /></linearGradient>
        <radialGradient id="crownPearl" cx=".35" cy=".35" r=".7"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#eadfca" /></radialGradient>
        <filter id="crownSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {/* shadow it casts on the head */}
      <path d="M22 104 Q85 132 148 104 Q85 124 22 104 Z" fill="#6b4a2a" opacity=".22" filter="url(#crownSoft)" />
      {/* points: the middle faces us, the side ones turn away round the head */}
      <path d="M18 96 Q14 62 10 38 Q30 60 46 72 Q66 42 85 16 Q104 42 124 72 Q140 60 160 38 Q156 62 152 96 Q85 116 18 96 Z"
        fill="url(#crownGold)" stroke="#b8925055" strokeWidth="1.5" strokeLinejoin="round" />
      {/* the band, bent round the head */}
      <path d="M18 84 Q85 104 152 84 L152 98 Q85 120 18 98 Z" fill="url(#crownBand)" stroke="#b8925044" strokeWidth="1" />
      <path d="M24 88 Q85 106 146 88" fill="none" stroke="#fff8e4" strokeWidth="2" opacity=".6" strokeLinecap="round" />
      {/* pearls: smaller towards the sides */}
      <circle cx="85" cy="15" r="6.5" fill="url(#crownPearl)" />
      <circle cx="11" cy="37" r="4.5" fill="url(#crownPearl)" /><circle cx="159" cy="37" r="4.5" fill="url(#crownPearl)" />
      {/* jewels in the room's pastels, squashed at the sides as the band turns */}
      <ellipse cx="85" cy="101" rx="7" ry="5.5" fill="#f2a3b5" /><ellipse cx="83" cy="99.5" rx="2.2" ry="1.4" fill="#fff" opacity=".7" />
      <ellipse cx="50" cy="97" rx="4.5" ry="4.5" fill="#a9cbe8" /><ellipse cx="120" cy="97" rx="4.5" ry="4.5" fill="#b5dcc4" />
      {/* soft light on the front, like on the clay figures */}
      <path d="M74 44 Q80 34 85 28" stroke="#fffaf0" strokeWidth="4" strokeLinecap="round" opacity=".55" fill="none" />
    </svg>
  )
}

export const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}` }

// every wish, HR's letter first
export function wishList(birthday, messages) {
  return [
    { icon: '💌', from: birthday.signedBy || 'ทีม HR', text: birthday.hrMessage },
    ...messages.map((m) => ({ icon: { cake: '🎂', congrats: '🎉', hug: '🫂' }[m.type] || '💬', from: m.fromName || 'ไม่ระบุชื่อ', text: m.message })),
  ].filter((w) => w.text)
}

// The group shot itself (1080 x 1080): room, banner, the friends, BDG in the
// crown, and the table with the cake in front. Used by the photo booth and as
// the first picture on each sheet of wishes.
export function PhotoScene({ birthday, messages }) {
  // seat the crown on the head: a little narrower than the head, band resting
  // just below the top of the head (head = circle (100, 62) r 40 in a 200-wide figure)
  const k = BDG.size / 200
  const headX = BDG.left + 100 * k
  const headTop = BDG.top + (62 - 40) * k
  const crownW = 66 * k
  const crownLeft = headX - crownW / 2
  const crownTop = headTop + 17 * k - (100 * crownW) / 170
  return (
    <>
      <div className="gp-room"><RoomBack theme={birthday.theme} /></div>
      <Banner />
      <div className="gp-crowd">
        {CROWD.map(([x, y, sz, seed, arms, hat], i) => (
          <div key={i} style={{ left: x, top: y }}><Person seed={seed} size={sz} arms={arms} hat={hat === null ? null : HATS[hat]} /></div>
        ))}
      </div>
      <div className="gp-bdg" style={{ left: BDG.left, top: BDG.top }}><Person seed={1} size={BDG.size} arms="up" /></div>
      <div className="gp-crown-wrap" style={{ left: crownLeft, top: crownTop }}><Crown width={crownW} /></div>
      {/* the table with the cake and presents, in front of BDG */}
      <div className="gp-table">
        <TableTop theme={birthday.theme} />
        <Cake layers={messages.length ? 3 : 2} color={birthday.favoriteColor} name={birthday.nickname} lit onBlow={() => {}} disabled />
      </div>
    </>
  )
}

export default function GroupPhoto({ birthday, messages, onBack }) {
  const wishes = wishList(birthday, messages)
  const [showWishes, setShowWishes] = useState(true)
  const [frame, setFrame] = useState('classic')
  const [shot, setShot] = useState(null)
  const [busy, setBusy] = useState(false)
  const [flash, setFlash] = useState(0)
  const [failed, setFailed] = useState(false)
  const [turned, setTurned] = useState(false)
  const polaRef = useRef(null)
  const trackRef = useRef(null)
  const fit = () => Math.min((window.innerWidth - 24) / PW, (window.innerHeight - 190) / PH)
  const [view, setView] = useState(fit)
  useEffect(() => {
    const on = () => setView(fit())
    window.addEventListener('resize', on)
    const t = setTimeout(() => setTurned(true), TURN_S * 1000 + 100)
    return () => { window.removeEventListener('resize', on); clearTimeout(t) }
  }, [])

  const download = (url) => {
    const a = document.createElement('a')
    a.href = url
    a.download = `HBD-${birthday.nickname}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
  const takePhoto = async () => {
    setBusy(true)
    setFailed(false)
    setFlash((n) => n + 1)
    // hold the running line of wishes where it is, so the photo shows it as seen
    const track = trackRef.current
    if (track) {
      const m = getComputedStyle(track).transform
      track.style.animation = 'none'
      track.style.transform = m === 'none' ? '' : m
    }
    const opts = { width: PW, height: PH, pixelRatio: 1, cacheBust: true }
    try {
      // web fonts can fail to embed inside some frames: then save without them
      const url = await toPng(polaRef.current, opts).catch(() => toPng(polaRef.current, { ...opts, skipFonts: true }))
      setShot(url)
      download(url)
    } catch {
      setFailed(true)
    }
    if (track) { track.style.animation = ''; track.style.transform = '' }
    setBusy(false)
  }

  const loopS = Math.max(14, wishes.length * 7) // seconds for the line of wishes to go round once
  const stickers = STICKERS[frame]

  return (
    <div className="gp-modal no-capture" role="dialog" aria-label="คำอวยพรจากเพื่อนๆ">
      <div className="gp-holder" style={{ width: PW * view, height: PH * view }}>
        {shot ? (
          <img className="gp-img" src={shot} alt={`รูปวันเกิด ${birthday.nickname}`} style={{ width: PW * view, height: PH * view }} />
        ) : (
          <div className="gp-scale" style={{ transform: `scale(${view})` }}>
            {/* the polaroid: this whole card is what the photo saves */}
            <div ref={polaRef} className={`gp-pola frame-${frame}`}>
              {stickers && stickers.map((s, i) => <span key={i} className={`gp-sticker s${i}`}>{s}</span>)}
              <div className="gp-photo">
                <div className={turned ? 'gp-cam settled' : 'gp-cam'}><PhotoScene birthday={birthday} messages={messages} /></div>
                {showWishes && wishes.length > 0 && (
                  <div className="gp-ticker">
                    <div ref={trackRef} className="gp-track" style={{ animationDuration: `${loopS}s` }}>
                      {[0, 1].map((copy) => wishes.map((w, i) => (
                        <span key={`${copy}-${i}`} className="gp-pill" aria-hidden={copy === 1}>
                          <span className="gp-pill-icon">{w.icon}</span><b>{w.from}</b> {w.text}
                        </span>
                      )))}
                    </div>
                  </div>
                )}
              </div>
              <div className="gp-caption">
                <div className="gp-cap-title">Happy Birthday {birthday.nickname}</div>
                <div className="gp-cap-date">{today()}</div>
              </div>
            </div>
          </div>
        )}
        {flash > 0 && <div key={flash} className="gp-flash" />}
      </div>

      {!shot && (
        <div className="gp-frames" role="radiogroup" aria-label="เลือกกรอบ">
          {FRAMES.map((f) => (
            <button key={f.id} role="radio" aria-checked={frame === f.id} className={frame === f.id ? 'on' : ''} onClick={() => setFrame(f.id)}>
              <i style={{ background: f.swatch }} />{f.label}
            </button>
          ))}
        </div>
      )}
      <div className="gp-bar">
        {!shot && <button className="gp-shoot" onClick={takePhoto} disabled={!turned || busy}>📷 {busy ? 'กำลังถ่าย…' : 'ถ่ายรูป'}</button>}
        {!shot && wishes.length > 0 && (
          <button onClick={() => setShowWishes((v) => !v)} aria-pressed={!showWishes}>{showWishes ? '🙈 ซ่อนคำอวยพร' : '💬 แสดงคำอวยพร'}</button>
        )}
        {shot && <button onClick={() => download(shot)}>⬇️ ดาวน์โหลดอีกครั้ง</button>}
        {shot && <button onClick={() => setShot(null)}>📷 ถ่ายใหม่</button>}
        <button onClick={onBack}>← กลับไปที่เค้ก</button>
        {shot && window.matchMedia?.('(pointer: coarse)').matches && <span className="gp-note">กดค้างที่รูปเพื่อบันทึกได้ด้วย</span>}
        {failed && <span className="gp-note">ถ่ายรูปไม่สำเร็จ ลองแคปหน้าจอแทนได้</span>}
      </div>
    </div>
  )
}
