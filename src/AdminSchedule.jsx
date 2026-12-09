import { useEffect, useState } from 'react'
import { getSettings, saveSettings } from './data.js'

// Tab: one-time setup of when the system opens and closes the pages and which
// emails go out. HR never opens or closes pages by hand.

function Toggle({ checked, onChange, label, sub }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden="true" />
      <span>
        {label}
        {sub && <small>{sub}</small>}
      </span>
    </label>
  )
}

export default function AdminSchedule() {
  const [saved, setSaved] = useState(null)
  const [s, setS] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    getSettings().then((st) => {
      setSaved(st)
      setS(st)
    })
  }, [])

  if (!s) return <div className="center">กำลังโหลด…</div>

  const set = (patch) => setS({ ...s, ...patch })
  const num = (v, min, max) => Math.max(min, Math.min(max, Number(v) || min))
  const dirty = JSON.stringify(s) !== JSON.stringify(saved)
  const save = async () => {
    await saveSettings(s)
    setSaved(s)
    setNote('บันทึกการตั้งค่าแล้ว')
    setTimeout(() => setNote(''), 2200)
  }

  return (
    <div className="schedule">
      <section className="card-box auto">
        <h2>ระบบเปิดและปิดให้อัตโนมัติ</h2>
        <p className="muted">ตั้งค่าครั้งเดียวด้านล่าง แล้วทุกคนที่มีวันเกิดจะเป็นแบบนี้เอง HR ไม่ต้องกดอะไร</p>
        <ol className="steps">
          <li><b>{s.inviteDaysBefore} วันก่อนวันเกิด</b> เปิดลิงก์หน้าอวยพร{s.emailInvite ? ` และส่งอีเมลชวน${s.inviteTo === 'team' ? 'ทีมเดียวกัน' : 'ทั้งบริษัท'}` : ' (ไม่ส่งอีเมล)'}</li>
          <li><b>วันเกิด {s.openTime} น.</b> เปิดหน้าวันเกิดให้เจ้าตัว{s.emailBdg ? ' และส่งอีเมลลิงก์ให้' : ' (ไม่ส่งอีเมล)'}{s.emailInvite && s.emailReminder ? ' พร้อมเตือนเพื่อนอีกครั้ง' : ''}</li>
          <li><b>{s.openDays} วันหลังวันเกิด</b> ลิงก์ทั้งสองหมดอายุเอง เปิดแล้วจะขึ้นว่า “หมดอายุแล้ว”</li>
        </ol>
      </section>

      <section className="card-box">
        <h2>เวลา</h2>
        <div className="form-grid">
          <label>
            เปิดหน้าวันเกิดเวลา
            <input type="time" value={s.openTime} onChange={(e) => set({ openTime: e.target.value || '09:00' })} />
            <small>ในวันเกิด (เวลาไทย)</small>
          </label>
          <label>
            ส่งลิงก์ชวนเพื่อนล่วงหน้า
            <span className="with-unit">
              <input type="number" min={0} max={14} value={s.inviteDaysBefore} onChange={(e) => set({ inviteDaysBefore: num(e.target.value, 0, 14) })} />
              วัน
            </span>
            <small>เพื่อนมีเวลาส่งเค้ก กอด และคำอวยพร</small>
          </label>
          <label>
            ลิงก์ใช้ได้อีก
            <span className="with-unit">
              <input type="number" min={1} max={30} value={s.openDays} onChange={(e) => set({ openDays: num(e.target.value, 1, 30) })} />
              วัน
            </span>
            <small>หลังวันเกิด แล้วหมดอายุเอง</small>
          </label>
        </div>
      </section>

      <section className="card-box">
        <h2>อีเมล</h2>
        <div className="toggles">
          <Toggle checked={s.emailBdg} onChange={(v) => set({ emailBdg: v })}
            label="ส่งอีเมลลิงก์ให้คนวันเกิด" sub="ถ้าปิด HR ต้องส่งลิงก์เองทางแชตหรือช่องทางอื่น" />
          <Toggle checked={s.emailInvite} onChange={(v) => set({ emailInvite: v })}
            label="ส่งอีเมลชวนเพื่อนร่วมอวยพร" sub="ส่งลิงก์หน้าอวยพรล่วงหน้าตามจำนวนวันด้านบน" />
          {s.emailInvite && (
            <>
              <label className="inline-select">
                ส่งถึง
                <select value={s.inviteTo} onChange={(e) => set({ inviteTo: e.target.value })}>
                  <option value="team">ทีมเดียวกัน</option>
                  <option value="company">ทั้งบริษัท</option>
                </select>
              </label>
              <Toggle checked={s.emailReminder} onChange={(v) => set({ emailReminder: v })}
                label="เตือนเพื่อนอีกครั้งเช้าวันเกิด" />
            </>
          )}
        </div>
      </section>

      <div className="actions sticky-save">
        <button className="primary" onClick={save} disabled={!dirty}>บันทึกการตั้งค่า</button>
        {dirty && <button onClick={() => setS(saved)}>ยกเลิกการแก้ไข</button>}
        <span className="admin-note" role="status">{note}</span>
      </div>
      <p className="muted small">หน้าเว็บเปิด/ปิดตามเวลานี้แล้ว (ยกเว้นเดโม A ที่เปิดไว้ตลอดเพื่อทดลอง) ส่วนการส่งอีเมลจริงจะเริ่มเมื่อเชื่อมต่อ Google Sheet + Apps Script</p>
    </div>
  )
}
