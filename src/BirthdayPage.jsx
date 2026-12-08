import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { toPng } from 'html-to-image'
import Stage from './Stage.jsx'
import Person from './Person.jsx'
import Cake from './Cake.jsx'
import HugPair from './HugPair.jsx'
import { RoomBack, TableTop, Ambient } from './Room.jsx'
import { getBirthday, getReactions, summarize } from './data.js'

const SONG_SECONDS = 30
const TICKET_DELAY_MS = 4500
const HUG_SCENE_MS = 3600
const CONFETTI_BURSTS = [0, 1, 3, 6]

// Colleagues filling the room around the round table, facing BDG (the viewer
// sits at the near edge). Listed back to front, so nearer people overlap the
// ones behind them. Far people are smaller.
const CROWD = [
  // far row along the wall: mostly heads and shoulders peeking over the others
  { x: 170, y: 318, size: 168, seed: 11 },
  { x: 410, y: 300, size: 164, seed: 12, arms: 'up' },
  { x: 640, y: 290, size: 160, seed: 13 },
  { x: 800, y: 292, size: 160, seed: 14 },
  { x: 960, y: 300, size: 164, seed: 15, arms: 'up' },
  // back row, just behind the table
  { x: 300, y: 392, size: 206, seed: 2 },
  { x: 500, y: 360, size: 206, seed: 3, arms: 'up' },
  { x: 880, y: 360, size: 206, seed: 4 },
  { x: 1070, y: 392, size: 206, seed: 5 },
  // left side of the table, closer and larger, overlapping in a little group
  { x: 60, y: 316, size: 236, seed: 1, arms: 'up' },
  { x: -60, y: 370, size: 270, seed: 6 },
  { x: 150, y: 400, size: 250, seed: 7 },
]

// Friends who sent a hug queue beside the table on the right, the line
// stepping back towards the wall. Spot 0 is the front of the queue.
const QUEUE_SPOTS = [
  { x: 1290, y: 372, size: 236 }, { x: 1392, y: 350, size: 222 }, { x: 1326, y: 328, size: 208 },
  { x: 1432, y: 316, size: 198 }, { x: 1356, y: 298, size: 188 }, { x: 1452, y: 288, size: 180 },
  { x: 1384, y: 274, size: 172 }, { x: 1468, y: 266, size: 166 },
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

  // Click the front of the queue: the hug plays out in the room, seen from the side.
  const hug = (i) => {
    if (hugging !== null) return
    setHugging(i)
    setTimeout(() => {
      setHugging(null)
      setHugged((h) => [...h, i])
    }, HUG_SCENE_MS)
  }

  // friends still waiting, in queue order
  const queue = summary.huggers.map((_, i) => i).filter((i) => !hugged.includes(i) && hugging !== i)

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
        <RoomBack />

        {/* Colleagues on the far side */}
        {CROWD.map((p, i) => (
          <div
            key={i}
            className={(stage === 'blown' ? 'crowd cheer' : 'crowd') + (p.size < 180 ? ' far' : '')}
            style={{ left: p.x, top: p.y, animationDelay: `${i * 0.35}s` }}
          >
            <Person seed={p.seed} size={p.size} arms={stage === 'blown' ? 'up' : p.arms} />
          </div>
        ))}

        {/* Round walnut table seen from BDG's seat */}
        <TableTop />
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

        {/* Friends who sent a hug, queuing beside the table (front of the queue is clickable) */}
        {queue
          .map((i, pos) => ({ i, pos, h: summary.huggers[i], spot: QUEUE_SPOTS[pos] }))
          .reverse()
          .map(({ i, pos, h, spot }) => (
            <button
              key={i}
              className={stage === 'blown' && pos === 0 ? 'waiting ready' : 'waiting'}
              style={{ left: spot.x, top: spot.y, animationDelay: `${pos * 0.3}s` }}
              onClick={() => hug(i)}
              disabled={stage !== 'blown' || hugging !== null || pos !== 0}
              aria-label={`รับกอดจาก ${h.fromName || 'เพื่อนร่วมงาน'}`}
            >
              {stage === 'blown' && pos === 0 && <span className="waiting-heart">❤️</span>}
              <Person seed={i + 7} size={spot.size} arms={pos === 0 ? 'open' : 'down'} />
              {pos === 0 && hugging === null && <span className="waiting-name">{h.fromName || 'เพื่อนร่วมงาน'}</span>}
            </button>
          ))}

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
              <span className="toast-heart">💖</span>
              {summary.huggers[hugging].fromName || 'เพื่อนร่วมงาน'} ส่งหัวใจให้คุณ
            </div>
          </>
        )}

        {stage === 'blown' && hugging === null && !showTicket && queue.length > 0 && (
          <div className="hint no-capture">คลิกที่เพื่อนคนแรกในคิวข้างโต๊ะเพื่อรับกอด</div>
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
