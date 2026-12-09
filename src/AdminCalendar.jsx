import { useEffect, useState } from 'react'
import { LEVELS, getPeople, getRules, getSettings, getTemplates, pickTemplate, scheduleFor } from './data.js'

// Tab: birthday calendar. Month grid with everyone's birthday (repeats every
// year); pick a day to see who, which template they get, and when the system
// opens and closes their pages automatically.
const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const md = (p) => p.birthday.slice(5) // "MM-DD"
const fmtDay = (d) => d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' })
const fmtTime = (d) => d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
const levelLabel = (id) => LEVELS.find((l) => l.id === id)?.label ?? id

export default function AdminCalendar() {
  const today = new Date()
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(today)
  const [data, setData] = useState(null)

  useEffect(() => {
    Promise.all([getPeople(), getTemplates(), getRules(), getSettings()]).then(([people, templates, rules, settings]) =>
      setData({ people, templates, rules, settings }),
    )
  }, [])

  if (!data) return <div className="center">กำลังโหลด…</div>
  const { people, templates, rules, settings } = data

  const y = month.getFullYear()
  const m = month.getMonth()
  const first = new Date(y, m, 1)
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  const cells = [
    ...Array.from({ length: first.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(y, m, i + 1)),
  ]
  const key = (d) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const bornOn = (d) => people.filter((p) => md(p) === key(d))
  const inMonth = people.filter((p) => Number(p.birthday.slice(5, 7)) === m + 1).sort((a, b) => md(a).localeCompare(md(b)))

  const shift = (n) => setMonth(new Date(y, m + n, 1))
  const goToday = () => {
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1))
    setSelected(today)
  }
  const dayPeople = bornOn(selected)

  return (
    <div className="cal-wrap">
      <section className="card-box cal">
        <div className="cal-head">
          <button onClick={() => shift(-1)} aria-label="เดือนก่อน">‹</button>
          <h2>{month.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}</h2>
          <button onClick={() => shift(1)} aria-label="เดือนถัดไป">›</button>
          <button className="ghost today-btn" onClick={goToday}>วันนี้</button>
        </div>
        <div className="cal-grid" role="grid">
          {WEEKDAYS.map((w) => <div key={w} className="cal-wd">{w}</div>)}
          {cells.map((d, i) =>
            d ? (
              <button
                key={i}
                className={['cal-day', sameDay(d, today) && 'today', sameDay(d, selected) && 'sel', bornOn(d).length && 'has'].filter(Boolean).join(' ')}
                onClick={() => setSelected(d)}
                aria-label={`${d.getDate()} ${bornOn(d).map((p) => p.nickname).join(' ')}`}
              >
                <span className="cal-num">{d.getDate()}</span>
                <span className="cal-people">
                  {bornOn(d).map((p) => (
                    <span key={p.id} className="cal-chip" style={{ '--c': p.favoriteColor }}>
                      <i />{p.nickname}
                    </span>
                  ))}
                </span>
              </button>
            ) : (
              <div key={i} className="cal-empty" />
            ),
          )}
        </div>
        <p className="muted small">เดือนนี้มีวันเกิด {inMonth.length} คน{inMonth.length ? `: ${inMonth.map((p) => `${p.nickname} (${Number(md(p).slice(3))})`).join(', ')}` : ''}</p>
      </section>

      <aside className="card-box cal-side">
        <h2>{fmtDay(selected)}</h2>
        {dayPeople.length === 0 && <p className="muted">ไม่มีใครเกิดวันนี้ เลือกวันที่มีชื่อในปฏิทินเพื่อดูรายละเอียด</p>}
        {dayPeople.map((p) => {
          const w = scheduleFor(p, settings, selected.getFullYear())
          const { template, how } = pickTemplate(p, templates, rules, selected.getFullYear())
          return (
            <div key={p.id} className="cal-person">
              <div className="cal-name">
                <span className="dot" style={{ background: p.favoriteColor }} />
                {p.nickname}
                <em className="how">{levelLabel(p.level)}</em>
              </div>
              <dl>
                <dt>Template</dt>
                <dd>{template?.name ?? '-'} <small>({{ random: 'สุ่ม', fixed: 'ตามระดับ', person: 'ตั้งเฉพาะคน' }[how]})</small></dd>
                <dt>ชวนเพื่อนอวยพร</dt>
                <dd>{settings.emailInvite ? `${fmtDay(w.inviteAt)} ${fmtTime(w.inviteAt)}` : `เปิดลิงก์ ${fmtDay(w.inviteAt)} (ไม่ส่งอีเมล)`}</dd>
                <dt>เปิดหน้าวันเกิด</dt>
                <dd>{fmtDay(w.openAt)} {fmtTime(w.openAt)}{settings.emailBdg ? ' + อีเมลถึงเจ้าตัว' : ''}</dd>
                <dt>ลิงก์หมดอายุ</dt>
                <dd>{fmtDay(w.closeAt)} {fmtTime(w.closeAt)}</dd>
              </dl>
            </div>
          )
        })}
        <p className="muted small">ทุกขั้นตอนระบบทำให้อัตโนมัติตามแท็บ “ตั้งเวลาและอีเมล” HR ไม่ต้องกดเปิดหรือปิดเอง</p>
      </aside>
    </div>
  )
}
