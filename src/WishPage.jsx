import { useEffect, useState } from 'react'
import { addReaction, getBirthday } from './data.js'

const OPTIONS = [
  { type: 'cake', emoji: '🎂', label: 'เค้ก', effect: 'ช่วยให้เค้กสูงขึ้น' },
  { type: 'congrats', emoji: '🎉', label: 'ยินดีด้วย', effect: 'พลุกระดาษหลังเป่าเทียน' },
  { type: 'hug', emoji: '❤️', label: 'กอด', effect: 'เดินเข้าไปกอด' },
]

export default function WishPage({ id }) {
  const [birthday, setBirthday] = useState(undefined)
  const [choice, setChoice] = useState(null)
  const [name, setName] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    getBirthday(id).then(setBirthday)
  }, [id])

  if (birthday === undefined) return <div className="center">กำลังโหลด…</div>
  if (birthday === null) return <div className="center">ลิงก์นี้หมดอายุแล้ว</div>

  if (sent) {
    const picked = OPTIONS.find((o) => o.type === choice)
    return (
      <div className="center wish-done">
        <div className="big-emoji">{picked.emoji}</div>
        <p>ส่งแล้ว! {picked.effect} ในหน้าของ{birthday.nickname}</p>
      </div>
    )
  }

  const send = async () => {
    await addReaction(id, choice, name)
    setSent(true)
  }

  return (
    <div className="wish">
      <h1>ร่วมอวยพรวันเกิด {birthday.nickname}</h1>
      <div className="options">
        {OPTIONS.map((o) => (
          <button
            key={o.type}
            className={choice === o.type ? 'option selected' : 'option'}
            onClick={() => setChoice(o.type)}
          >
            <span className="big-emoji">{o.emoji}</span>
            <span>{o.label}</span>
            <small>{o.effect}</small>
          </button>
        ))}
      </div>
      <input
        placeholder="ชื่อของคุณ (ไม่ใส่ก็ได้)"
        maxLength={20}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button className="send" disabled={!choice} onClick={send}>ส่ง</button>
    </div>
  )
}
