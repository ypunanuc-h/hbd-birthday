import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { toPng } from 'html-to-image'
import Stage from './Stage.jsx'
import Person from './Person.jsx'
import Cake from './Cake.jsx'
import { getBirthday, getReactions, summarize } from './data.js'

const SONG_SECONDS = 30
const TICKET_DELAY_MS = 4500
const HUG_SCENE_MS = 3200
const CONFETTI_BURSTS = [0, 1, 3, 6]

// Colleagues standing on the far side of the table, facing the birthday person.
const CROWD = [
  { x: 130, y: 250, size: 230, shirt: '#b5d8f7', seed: 1 },
  { x: 360, y: 205, size: 250, shirt: '#ffcfa3', seed: 2 },
  { x: 610, y: 175, size: 260, shirt: '#c8e6c9', seed: 3, arms: 'up' },
  { x: 990, y: 180, size: 260, shirt: '#f8bbd0', seed: 4 },
  { x: 1240, y: 210, size: 250, shirt: '#d1c4e9', seed: 5, arms: 'up' },
  { x: 1460, y: 255, size: 230, shirt: '#fff59d', seed: 6 },
]
const GARLAND = ['#90caf9', '#f48fb1', '#ffcc80', '#a5d6a7', '#ce93d8', '#80deea', '#ffab91', '#bcaaa4']

// Friends who sent a hug wait in a small group on the left of the table.
const QUEUE_SPOTS = [
  { x: 20, y: 470 }, { x: 150, y: 500 }, { x: 70, y: 560 }, { x: 200, y: 590 },
  { x: -10, y: 620 }, { x: 120, y: 650 }, { x: 240, y: 680 }, { x: 40, y: 700 },
]

export default function BirthdayPage({ id }) {
  const [birthday, setBirthday] = useState(undefined)
  const [summary, setSummary] = useState(null)
  const [stage, setStage] = useState('letter') // letter -> card -> scene -> blown
  const [hugging, setHugging] = useState(null) // index of the friend in the hug scene
  const [hugged, setHugged] = useState([]) // friends who already hugged
  const [showTicket, setShowTicket] = useState(false)
  const [playing, setPlaying] = useState(false)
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

  if (birthday === undefined || !summary) return <div className="center">กำลังโหลด…</div>
  if (birthday === null) return <div className="center">ไม่พบหน้านี้ หรือหน้านี้หมดอายุแล้ว</div>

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
    const bursts = CONFETTI_BURSTS[summary.confettiLevel]
    for (let i = 0; i < bursts; i++) {
      setTimeout(
        () => confetti({ particleCount: 110, spread: 90, origin: { x: 0.15 + Math.random() * 0.7, y: 0.55 } }),
        300 + i * 350,
      )
    }
    setTimeout(() => setShowTicket(true), TICKET_DELAY_MS)
  }

  // Click a waiting friend: cut to a third-person view of the hug, then back.
  const hug = (i) => {
    if (hugging !== null) return
    setHugging(i)
    setTimeout(() => {
      setHugging(null)
      setHugged((h) => [...h, i])
    }, HUG_SCENE_MS)
  }

  const saveImage = async () => {
    if (!stageRef.current) return
    const node = stageRef.current
    const url = await toPng(node, {
      width: node.offsetWidth,
      height: node.offsetHeight,
      style: { transform: 'none', left: '0', top: '0' },
      filter: (el) => !el.classList?.contains('no-capture'),
    })
    const link = document.createElement('a')
    link.download = `hbd-${birthday.nickname}.png`
    link.href = url
    link.click()
  }

  return (
    <div className="page">
      <audio ref={audioRef} src="/music/hbd.mp3" preload="auto" />

      <Stage stageRef={stageRef}>
        {/* Wall + window onto a green field */}
        <div className="wall" />
        <div className="window">
          <div className="sky" />
          <div className="hill hill-back" />
          <div className="hill hill-front" />
        </div>
        <div className="garland">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} style={{ background: GARLAND[i % GARLAND.length] }} />
          ))}
        </div>
        <div className="sparkles">
          {Array.from({ length: 24 }).map((_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%`, animationDelay: `${(i % 7) * 0.6}s` }} />
          ))}
        </div>

        {/* Colleagues on the far side */}
        {CROWD.map((p, i) => (
          <div
            key={i}
            className={stage === 'blown' ? 'crowd cheer' : 'crowd'}
            style={{ left: p.x, top: p.y, animationDelay: `${i * 0.35}s` }}
          >
            <Person seed={p.seed} size={p.size} arms={stage === 'blown' ? 'up' : p.arms} />
          </div>
        ))}

        {/* Table seen from the head seat */}
        <div className="table" />

        {(stage === 'letter' || stage === 'card') && (
          <button
            className={stage === 'card' ? 'table-letter opened' : 'table-letter'}
            onClick={openLetter}
            disabled={stage !== 'letter'}
            aria-label="เปิดจดหมาย"
          >
            <span className="flap" />
            <span className="seal">✦</span>
            <span className="letter-to">ถึง {birthday.nickname}</span>
          </button>
        )}
        {stage === 'letter' && <div className="hint no-capture">คลิกที่จดหมายบนโต๊ะเพื่อเปิด</div>}

        {stage === 'card' && (
          <div className="greeting-card">
            <div className="card-sparkle">✦</div>
            <div className="card-title">สุขสันต์วันเกิด</div>
            <div className="card-name">{birthday.nickname}</div>
            <p>วันนี้ทุกคนมารวมตัวกันที่โต๊ะนี้เพื่อคุณ</p>
            <button onClick={closeCard}>ไปเป่าเทียนกันเถอะ</button>
          </div>
        )}

        {(stage === 'scene' || stage === 'blown') && <Cake
          layers={summary.layers}
          color={birthday.favoriteColor}
          name={birthday.nickname}
          lit={stage !== 'blown'}
          onBlow={blow}
          disabled={stage !== 'scene'}
        />}

        {/* Friends who sent a hug, waiting on the left of the table */}
        {summary.huggers.map((h, i) =>
          hugged.includes(i) || hugging === i ? null : (
            <button
              key={i}
              className={stage === 'blown' ? 'waiting ready' : 'waiting'}
              style={{ left: QUEUE_SPOTS[i].x, top: QUEUE_SPOTS[i].y, animationDelay: `${i * 0.3}s` }}
              onClick={() => hug(i)}
              disabled={stage !== 'blown' || hugging !== null}
              aria-label={`รับกอดจาก ${h.fromName || 'เพื่อนร่วมงาน'}`}
            >
              {stage === 'blown' && <span className="waiting-heart">❤️</span>}
              <Person seed={i + 7} size={150} arms="open" />
              {h.fromName && <span className="waiting-name">{h.fromName}</span>}
            </button>
          ),
        )}

        {/* Third-person hug scene: we see ourselves from behind, hugging the friend */}
        {hugging !== null && (
          <div className="hug-scene">
            <div className="wall" />
            <div className="window small">
              <div className="sky" />
              <div className="hill hill-back" />
              <div className="hill hill-front" />
            </div>
            <div className="round-table">
              <div className="mini-cake" style={{ background: `color-mix(in srgb, ${birthday.favoriteColor} 45%, white)` }} />
            </div>
            <div className="hug-pair">
              <div className="friend-figure"><Person seed={hugging + 7} size={320} arms="none" /></div>
              <div className="me-figure">
                <Person seed={0} size={360} arms="embrace" hat={birthday.favoriteColor} />
                <span className="me-label">คุณ</span>
              </div>
              {/* the friend's hands wrapping round our back */}
              <svg className="friend-hands" width="600" height="640" viewBox="0 0 600 640">
                <defs>
                  <linearGradient id="hands-grad" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#c9ced3" />
                  </linearGradient>
                </defs>
                {['M186 372 Q196 420 246 426', 'M354 366 Q348 414 300 424'].map((d) => (
                  <g key={d}>
                    <path d={d} stroke="#00000016" strokeWidth="42" strokeLinecap="round" fill="none" transform="translate(3 6)" />
                    <path d={d} stroke="url(#hands-grad)" strokeWidth="38" strokeLinecap="round" fill="none" />
                  </g>
                ))}
              </svg>
            </div>
            <div className="hearts">
              {Array.from({ length: 9 }).map((_, k) => (
                <span key={k} style={{ left: `${44 + ((k * 7) % 14)}%`, animationDelay: `${0.4 + k * 0.22}s` }}>❤️</span>
              ))}
            </div>
            <div className="heart-toast">
              <span className="toast-heart">💖</span>
              {summary.huggers[hugging].fromName || 'เพื่อนร่วมงาน'} ส่งหัวใจให้คุณ
            </div>
          </div>
        )}

        {stage === 'blown' && hugging === null && !showTicket && summary.huggers.length > hugged.length && (
          <div className="hint no-capture">คลิกที่เพื่อนทางซ้ายเพื่อรับกอด</div>
        )}
        {stage === 'blown' && summary.extraHuggers > 0 && hugging === null && showTicket && (
          <div className="hint">อีก {summary.extraHuggers} คนส่งกอดมาให้</div>
        )}
        {stage === 'scene' && <div className="hint no-capture">คลิกที่เค้กเพื่อเป่าเทียน</div>}

        {showTicket && (
          <div className="ticket">
            <div className="ticket-title">Happy Birthday, {birthday.nickname}</div>
            <p>{birthday.hrMessage}</p>
            <div className="ticket-sign">{birthday.signedBy}</div>
            <div className="ticket-actions no-capture">
              <button onClick={saveImage}>บันทึกเป็นรูป</button>
              <button className="ghost" onClick={() => setShowTicket(false)}>ดูฉากต่อ</button>
            </div>
            <small className="no-capture">หน้านี้เปิดดูได้ 7 วัน อย่าลืมบันทึกรูปเก็บไว้นะ</small>
          </div>
        )}
      </Stage>

      <button className="music" onClick={toggleMusic} aria-label={playing ? 'ปิดเสียง' : 'เปิดเพลง'}>
        {playing ? '🔊 ปิดเสียง' : '🔈 เปิดเพลง'}
      </button>
    </div>
  )
}
