import { useState } from 'react'
import { resetDemoData } from './data.js'
import AdminCalendar from './AdminCalendar.jsx'
import AdminTemplates from './AdminTemplates.jsx'
import AdminRules from './AdminRules.jsx'
import AdminSchedule from './AdminSchedule.jsx'

// HR admin (/admin): four tabs.
//  1. ปฏิทิน       who has a birthday when, and what happens for them
//  2. Template     write the greetings shown on the card BDG opens first
//  3. ใครได้อะไร   which template each level / person gets (random or fixed)
//  4. ตั้งเวลา     one-time setup: when pages open/close and which emails go out
const TABS = [
  ['calendar', 'ปฏิทินวันเกิด'],
  ['templates', 'Template คำอวยพร'],
  ['rules', 'เลือก template ให้ใคร'],
  ['schedule', 'ตั้งเวลาและอีเมล'],
]

export default function AdminPage() {
  const [tab, setTab] = useState('calendar')
  const [version, setVersion] = useState(0) // bump to reload every tab after a reset
  const [note, setNote] = useState('')

  const resetAll = async () => {
    await resetDemoData()
    setVersion((v) => v + 1)
    setNote('รีเซ็ตข้อมูลทดสอบแล้ว')
    setTimeout(() => setNote(''), 2200)
  }

  return (
    <div className="admin">
      <header className="admin-head">
        <div>
          <h1>หลังบ้าน HR</h1>
          <p>ดูวันเกิดทุกคน จัดการคำอวยพร และตั้งค่าครั้งเดียวให้ระบบทำงานเอง</p>
        </div>
        <div className="row">
          <span className="admin-note" role="status">{note}</span>
          <button className="ghost" onClick={resetAll}>รีเซ็ตข้อมูลทดสอบ</button>
        </div>
      </header>

      <nav className="admin-tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      <div className="admin-panel">
        {tab === 'calendar' && <AdminCalendar key={version} />}
        {tab === 'templates' && <AdminTemplates key={version} />}
        {tab === 'rules' && <AdminRules key={version} />}
        {tab === 'schedule' && <AdminSchedule key={version} />}
      </div>
    </div>
  )
}
