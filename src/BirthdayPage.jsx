import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import Stage, { usePortrait } from './Stage.jsx'
import Person from './Person.jsx'
import Cake from './Cake.jsx'
import HugPair, { HugIcon } from './HugPair.jsx'
import FitwheyFinale from './FitwheyFinale.jsx'
import { RoomBack, TableTop, Ambient } from './Room.jsx'
import { getBirthday, getReactions, summarize } from './data.js'

const fmtWhen = (d) =>
  d.toLocaleString('th-TH', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + ' น.'

const SONG_SECONDS = 30
const HUG_SCENE_MS = 3600
const CONFETTI_BURSTS = [0, 1, 3, 6]

// Colleagues packed close together around the round table, facing BDG (the
// viewer sits at the near edge). Listed back to front, so nearer people
// overlap the ones behind them. Far people are smaller; many wear party hats.
const HATS = ['#f6b8c8', '#a9d8e8', '#fbd78b', '#c9b6e8', '#9fd6b0']
const CROWD = [
  // far row: heads and shoulders peeking over the others
  { x: 250, y: 300, size: 180, seed: 11, hat: HATS[1] },
  { x: 390, y: 286, size: 180, seed: 12, arms: 'up' },
  { x: 530, y: 278, size: 180, seed: 13, hat: HATS[2] },
  { x: 670, y: 272, size: 180, seed: 14 },
  { x: 810, y: 272, size: 180, seed: 15, hat: HATS[0] },
  { x: 950, y: 278, size: 180, seed: 16, arms: 'up' },
  { x: 1080, y: 290, size: 180, seed: 17, hat: HATS[3] },
  // back row, right at the table edge
  { x: 190, y: 410, size: 228, seed: 2, hat: HATS[0] },
  { x: 340, y: 372, size: 228, seed: 3, arms: 'up' },
  { x: 500, y: 350, size: 228, seed: 4, hat: HATS[4] },
  { x: 880, y: 350, size: 228, seed: 5, arms: 'up', hat: HATS[2] },
  { x: 1040, y: 372, size: 228, seed: 8 },
  // left side of the table, close and large
  { x: -70, y: 340, size: 300, seed: 1, arms: 'up', hat: HATS[1] },
  { x: 70, y: 410, size: 280, seed: 6, hat: HATS[3] },
]

// Friends who sent a hug stand close together on the right side of the table.
// Each has a hug icon over their head until BDG hugs them; after the hug they
// stay in the room, just without the icon. Spot 0 is the nearest.
// every spot stays inside the 1600-wide stage (x + size <= 1600), so nobody is
// cut off on a narrow phone screen
const QUEUE_SPOTS = [
  { x: 1170, y: 400, size: 270 }, { x: 1310, y: 372, size: 280 }, { x: 1080, y: 340, size: 232 },
  { x: 1240, y: 312, size: 240 }, { x: 1360, y: 292, size: 236 }, { x: 1050, y: 296, size: 204 },
  { x: 1180, y: 272, size: 206 }, { x: 1330, y: 252, size: 204 },
]

// kiosk: the autoplay-only links show no buttons at all, even after it ends,
// and taps do nothing.
export default function BirthdayPage({ id, autoStart = false, kiosk = false }) {
  const [birthday, setBirthday] = useState(undefined)
  const [summary, setSummary] = useState(null)
  const [stage, setStage] = useState('letter') // letter -> card -> scene -> blown
  const [hugging, setHugging] = useState(null) // index of the friend in the hug scene
  const [hugged, setHugged] = useState([]) // friends who already hugged
  const [showNotes, setShowNotes] = useState(false)
  const [finale, setFinale] = useState(false) // special pages: the camera turns to the birthday figure
  const [playing, setPlaying] = useState(false)
  const [auto, setAuto] = useState(autoStart) // autoplay: the page presses each step by itself
  const portrait = usePortrait()
  const audioRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => {
    getBirthday(id).then(setBirthday)
    getReactions(id).then((r) => setSummary(summarize(r)))
  }, [id])

  useEffect(() => {
    const a = audioRef.current
    if (!a) return
    const stop = () => a.currentTime >= SONG_SECONDS && (a.pause(), setPlaying(false))
    a.addEventListener('timeupdate', stop)
    return () => a.removeEventListener('timeupdate', stop)
  }, [birthday])

  // Autoplay: each render schedules the next step for the current state.
  useEffect(() => {
    if (!auto || !birthday || !summary) return
    const later = (ms, fn) => { const t = setTimeout(fn, ms); return () => clearTimeout(t) }
    if (stage === 'letter') return later(900, () => setStage('card'))
    if (stage === 'card') return later(5200, () => setStage('scene'))
    if (stage === 'scene') return later(1600, () => blowRef.current())
    if (stage !== 'blown' || hugging !== null || finale) return
    const next = summary.huggers.findIndex((_, i) => !hugged.includes(i))
    if (next >= 0) return later(hugged.length ? 900 : 2600, () => hugRef.current(next))
    if (birthday.finale) return later(2600, () => setFinale(true)) // the finale flexes by itself
    if (summary.messages.length && !showNotes) return later(1500, () => { setShowNotes(true); setAuto(false) })
    setAuto(false)
  }, [auto, stage, hugging, hugged, finale, showNotes, birthday, summary])
  const blowRef = useRef(null)
  const hugRef = useRef(null)

  if (birthday === undefined || !summary) return <div className="center">กำลังโหลด…</div>
  if (birthday === null) return <div className="center">ไม่พบหน้านี้ หรือหน้านี้หมดอายุแล้ว</div>
  if (birthday.pageStatus === 'before')
    return <div className="center">หน้านี้จะเปิดให้อัตโนมัติในวันเกิด {fmtWhen(birthday.window.openAt)} แล้วเจอกันนะ</div>
  if (birthday.pageStatus === 'closed') return <div className="center">หน้านี้หมดอายุแล้ว ขอบคุณที่มาร่วมฉลองกัน</div>

  const toggleMusic = () => {
    const a = audioRef.current
    if (!a) return
    if (playing) a.pause()
    else a.play().catch(() => {})
    setPlaying(!playing)
  }

  const openLetter = () => setStage('card')
  const closeCard = () => setStage('scene')

  const blow = () => {
    if (stage !== 'scene') return
    setStage('blown')
    const bursts = CONFETTI_BURSTS[birthday.confettiLevel ?? summary.confettiLevel]
    for (let i = 0; i < bursts; i++) {
      setTimeout(
        () => confetti({ particleCount: 110, spread: 90, origin: { x: 0.15 + Math.random() * 0.7, y: 0.55 } }),
        300 + i * 350,
      )
    }
  }

  // Click a friend with a heart: the hug plays out in the room, seen from the side.
  const hug = (i) => {
    if (hugging !== null) return
    setHugging(i)
    setTimeout(() => {
      setHugging(null)
      setHugged((h) => [...h, i])
    }, HUG_SCENE_MS)
  }

  blowRef.current = blow
  hugRef.current = hug
  const startAuto = () => {
    setStage('letter'); setHugging(null); setHugged([]); setShowNotes(false); setFinale(false); setAuto(true)
  }
  // phones: pan the stage to the friends on the right while hugs are going on
  // (the queue), and centre the hugging pair (x 1190 + 380/2) while a hug plays
  const hugsLeft = summary.huggers.length > hugged.length
  // the middle of the friends still waiting (only the ones shown in the queue)
  const waitingIdx = summary.huggers.map((_, i) => i).filter((i) => i < QUEUE_SPOTS.length && !hugged.includes(i))
  const queueX = waitingIdx.length
    ? waitingIdx.reduce((a, i) => a + QUEUE_SPOTS[i].x + QUEUE_SPOTS[i].size / 2, 0) / waitingIdx.length
    : 800
  const focusX = !portrait || stage !== 'blown' || finale ? 800 : hugging !== null ? 1380 : hugsLeft ? queueX : 800

  const waitingCount = summary.huggers.filter((_, i) => !hugged.includes(i) && hugging !== i).length

  return (
    <div className={auto || kiosk ? 'page autoplaying' : 'page'}>
      <audio ref={audioRef} src="/music/hbd.mp3" preload="auto" />

      <Stage stageRef={stageRef} focusX={focusX}>
        <RoomBack theme={birthday.theme} />

        {/* Colleagues on the far side */}
        {CROWD.map((p, i) => (
          <div
            key={i}
            className={(stage === 'blown' ? 'crowd cheer' : 'crowd') + (p.size < 180 ? ' far' : '')}
            style={{ left: p.x, top: p.y, animationDelay: `${i * 0.35}s` }}
          >
            <Person seed={p.seed} size={p.size} hat={p.hat} arms={stage === 'blown' ? 'up' : p.arms} />
          </div>
        ))}

        {/* Friends who sent a hug, standing at the far side of the table (it hides their legs).
            Back ones first so the front ones overlap them. */}
        {summary.huggers
          .map((h, i) => ({ h, i, spot: QUEUE_SPOTS[i] }))
          .reverse()
          .map(({ h, i, spot }) => {
            if (hugging === i) return null // this friend is in the hug right now
            const done = hugged.includes(i)
            const ready = stage === 'blown' && !done
            return (
              <button
                key={i}
                className={ready ? 'waiting ready' : 'waiting'}
                style={{ left: spot.x, top: spot.y, animationDelay: `${i * 0.3}s` }}
                onClick={() => hug(i)}
                disabled={!ready || hugging !== null}
                aria-label={`รับกอดจาก ${h.fromName || 'เพื่อนร่วมงาน'}`}
              >
                {!done && <span className="waiting-hug"><HugIcon size={52} /></span>}
                <Person seed={i + 7} size={spot.size} arms={ready ? 'open' : 'down'} />
                <span className="waiting-name">{h.fromName || 'เพื่อนร่วมงาน'}</span>
              </button>
            )
          })}

        {/* Round walnut table seen from BDG's seat: only its far half shows, the near
            edge runs off the bottom of the screen (no legs) */}
        <TableTop theme={birthday.theme} />
        <Ambient dim={hugging !== null} />

        {(stage === 'letter' || stage === 'card') && (
          <button
            className={stage === 'card' ? 'table-letter opened' : 'table-letter'}
            onClick={openLetter}
            disabled={stage !== 'letter'}
            aria-label="เปิดจดหมาย"
          >
            <span className="flap" />
            <span className="seal">✦</span>
            <span className="letter-to">{birthday.letterLabel ?? `ถึง ${birthday.nickname}`}</span>
          </button>
        )}
        {stage === 'letter' && !auto && <div className="hint no-capture">คลิกจดหมายเพื่อเปิด</div>}

        {stage === 'card' && (
          <div className="greeting-card">
            <div className="card-sparkle">✦</div>
            <div className="card-title">{birthday.cardTitle || 'สุขสันต์วันเกิด'}</div>
            <div className="card-name">{birthday.nickname}</div>
            {/* the HR greeting chosen in /admin */}
            <p className="card-message">{birthday.hrMessage}</p>
            <div className="card-sign">{birthday.signedBy}</div>
            <button onClick={closeCard}>ไปเป่าเทียนกันเถอะ</button>
          </div>
        )}

        {(stage === 'scene' || stage === 'blown') && <Cake
          layers={birthday.layers ?? summary.layers}
          color={birthday.favoriteColor}
          name={birthday.nickname}
          lit={stage !== 'blown'}
          onBlow={blow}
          disabled={stage !== 'scene'}
        />}

        {/* The hug happens right here in the room, seen from the side */}
        {hugging !== null && (
          <>
            <div className="hug-pair">
              <HugPair hat={birthday.favoriteColor} size={380} />
              <span className="hug-tag friend">{summary.huggers[hugging].fromName || 'เพื่อนร่วมงาน'}</span>
              <span className="hug-tag me">คุณ</span>
            </div>
            <div className="hearts">
              {Array.from({ length: 9 }).map((_, k) => (
                <span key={k} style={{ left: 1260 + ((k * 53) % 220), animationDelay: `${0.5 + k * 0.24}s` }}>❤️</span>
              ))}
            </div>
            <div className="heart-toast">
              <span className="toast-hug"><HugIcon size={56} /></span>
              <span className="toast-text">
                {summary.huggers[hugging].fromName || 'เพื่อนร่วมงาน'} ส่งกอดให้คุณ
                {summary.huggers[hugging].message && <small>“{summary.huggers[hugging].message}”</small>}
              </span>
            </div>
          </>
        )}

        {stage === 'blown' && hugging === null && waitingCount > 0 && (
          <div className="hint no-capture">คลิกเพื่อนเพื่อรับกอด</div>
        )}
        {stage === 'blown' && summary.extraHuggers > 0 && hugging === null && waitingCount === 0 && (
          <div className="hint">อีก {summary.extraHuggers} คนส่งกอดมาให้</div>
        )}
        {stage === 'scene' && <div className="hint no-capture">คลิกเค้กเพื่อเป่าเทียน</div>}

        {stage === 'blown' && hugging === null && summary.messages.length > 0 && (
          <button className="notes-open no-capture" onClick={() => setShowNotes(true)}>
            💌 คำอวยพร ({summary.messages.length})
          </button>
        )}

        {/* Messages friends wrote on the wish page, as little notes */}
        {showNotes && (
          // a click or tap anywhere closes it (no close button)
          <div className="notes no-capture" role="dialog" aria-label="คำอวยพรจากเพื่อน" onClick={() => setShowNotes(false)}>
            <div className="notes-head">
              <span>คำอวยพรจากเพื่อนๆ</span>
              <small>{portrait ? 'แตะ' : 'คลิก'}ที่ใดก็ได้เพื่อปิด</small>
            </div>
            <div className="notes-grid">
              {summary.messages.map((m, k) => (
                <div key={k} className="note" style={{ transform: `rotate(${((k * 5) % 7) - 3}deg)` }}>
                  <p>{m.message}</p>
                  <div className="note-from">
                    {{ cake: '🎂', congrats: '🎉', hug: '🫂' }[m.type]} {m.fromName || 'ไม่ระบุชื่อ'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {birthday.finale === 'fitwhey' && stage === 'blown' && hugging === null && !finale && (
          <button className="finale-open no-capture" onClick={() => setFinale(true)}>🎥 หันกล้องไปหา {birthday.nickname}</button>
        )}
        {finale && <FitwheyFinale theme={birthday.theme} auto={auto} onBack={() => { setFinale(false); setAuto(false) }} onDone={() => setAuto(false)} />}

        {!finale && !auto && <button className="auto-btn no-capture" onClick={startAuto}>▶ เล่นอัตโนมัติ</button>}
      </Stage>

      {/* autoplay shows no buttons; a tap anywhere stops it and brings them back */}
      {(auto || kiosk) && <div className="auto-catch" onClick={() => !kiosk && setAuto(false)} aria-label="แตะเพื่อหยุดเล่นอัตโนมัติ" />}
      <button className="music" onClick={toggleMusic} aria-label={playing ? 'ปิดเสียง' : 'เปิดเพลง'}>
        {playing ? '🔊 ปิดเสียง' : '🔈 เปิดเพลง'}
      </button>
    </div>
  )
}
