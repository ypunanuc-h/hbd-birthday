import { useEffect, useState } from 'react'
import { addReaction, getBirthday, getReactions, MESSAGE_MAX } from './data.js'

const OPTIONS = [
  { type: 'cake', emoji: '🎂', label: 'เค้ก', effect: 'เพิ่ม layer เค้ก' },
  { type: 'congrats', emoji: '🎉', label: 'ยินดีด้วย', effect: 'พลุกระดาษหลังเป่าเทียน' },
  { type: 'hug', emoji: '❤️', label: 'กอด', effect: 'เดินเข้าไปกอด' },
]

export default function WishPage({ id }) {
  const [birthday, setBirthday] = useState(undefined)
  const [choice, setChoice] = useState(null)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [toast, setToast] = useState(null) // { emoji, text } shown at the side after sending
  const [reactions, setReactions] = useState([])
  const [showWho, setShowWho] = useState(null) // reaction type whose senders are listed

  useEffect(() => {
    getBirthday(id).then(setBirthday)
    getReactions(id).then(setReactions)
  }, [id])

  if (birthday === undefined) return <div className="center">กำลังโหลด…</div>
  if (birthday === null) return <div className="center">ลิงก์นี้หมดอายุแล้ว</div>
  if (birthday.wishStatus === 'before')
    return <div className="center">ยังไม่เปิดให้อวยพร ลิงก์นี้จะเปิดให้อัตโนมัติ {birthday.window.inviteAt.toLocaleDateString('th-TH', { day: 'numeric', month: 'long' })}</div>
  if (birthday.wishStatus === 'none') return <div className="center">หน้านี้ไม่ได้เปิดให้อวยพร</div>
  if (birthday.wishStatus === 'closed') return <div className="center">ลิงก์นี้หมดอายุแล้ว</div>

  const byType = (type) => reactions.filter((r) => r.type === type)

  // List of who sent a reaction type (named people + how many left no name)
  const whoPanel = showWho && (() => {
    const o = OPTIONS.find((x) => x.type === showWho)
    const list = byType(showWho)
    const named = list.filter((r) => r.fromName)
    const anon = list.length - named.length
    return (
      <div className="who" role="region" aria-label={`คนที่ส่ง${o.label}`}>
        <div className="who-head">
          <span>{o.emoji} คนที่ส่ง{o.label} · {list.length} คน</span>
          <button className="who-close" onClick={() => setShowWho(null)} aria-label="ปิด">✕</button>
        </div>
        <div className="who-list">
          {named.map((r, k) => <span key={k} className="who-chip">{r.fromName}</span>)}
          {anon > 0 && <span className="who-chip anon">ไม่ระบุชื่อ {anon} คน</span>}
        </div>
      </div>
    )
  })()

  // Count badges like app notifications; tap one to see who sent it
  const badge = (type, label) => {
    const n = byType(type).length
    return n > 0 ? (
      <button
        className={showWho === type ? 'badge on' : 'badge'}
        onClick={() => setShowWho(showWho === type ? null : type)}
        aria-label={`${label} ${n} คน ดูว่าใครส่ง`}
      >
        {n > 99 ? '99+' : n}
      </button>
    ) : null
  }

  // Stay on the form after sending: show a small alert at the side, update the
  // counts, and clear the choice and message (the name is kept for next time).
  const send = async () => {
    const picked = OPTIONS.find((o) => o.type === choice)
    await addReaction(id, choice, name, message)
    setReactions(await getReactions(id))
    setChoice(null)
    setMessage('')
    const t = { emoji: picked.emoji, text: `ส่ง${picked.label}แล้ว! ${picked.effect}ในหน้าของ ${birthday.nickname}`, at: Date.now() }
    setToast(t)
    setTimeout(() => setToast((cur) => (cur?.at === t.at ? null : cur)), 3500)
  }

  return (
    <div className="wish">
      <h1>ร่วมอวยพรวันเกิด {birthday.nickname}</h1>
      <div className="options">
        {OPTIONS.map((o) => (
          <div key={o.type} className="option-wrap">
            <button
              className={choice === o.type ? 'option selected' : 'option'}
              onClick={() => setChoice(o.type)}
            >
              <span className="big-emoji">{o.emoji}</span>
              <span>{o.label}</span>
              <small>{o.effect}</small>
            </button>
            {badge(o.type, o.label)}
          </div>
        ))}
      </div>
      {whoPanel}
      {reactions.length > 0 && !showWho && <small className="badge-hint">กดตัวเลขสีแดงเพื่อดูว่าใครส่งอะไรบ้าง</small>}
      <label className="wish-msg">
        <span>ชื่อของคุณ <small>(ไม่ใส่ก็ได้)</small></span>
        <input
          placeholder="เช่น B"
          maxLength={20}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label className="wish-msg">
        <span>คำอวยพร <small>(ไม่ใส่ก็ได้)</small></span>
        <textarea
          rows={3}
          maxLength={MESSAGE_MAX}
          placeholder={`เขียนอะไรถึง${birthday.nickname}สักหน่อย`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <small className="count">{message.length}/{MESSAGE_MAX}</small>
      </label>
      <button className="send" disabled={!choice} onClick={send}>ส่ง</button>

      <div className="toast-area" aria-live="polite">
        {toast && (
          <div key={toast.at} className="side-toast">
            <span className="side-toast-emoji">{toast.emoji}</span>
            <span>{toast.text}</span>
            <button onClick={() => setToast(null)} aria-label="ปิด">✕</button>
          </div>
        )}
      </div>
    </div>
  )
}
