import { useEffect, useState } from 'react'
import {
  CATEGORIES, LEVELS, fillTemplate, getPeople, getRules, getTemplates, pickTemplate, savePeople, saveRules,
} from './data.js'

// Tab 2: who gets which template, so HR never has to pick one each time.
//  - a rule per level: random from a group (staff feel it's personal) or one fixed template
//  - optional per-person choice that overrides the rule
const toValue = (rule) => (rule.mode === 'fixed' ? `fixed:${rule.templateId}` : `random:${rule.category}`)
const fromValue = (v) => {
  const [mode, ref] = v.split(':')
  return mode === 'fixed' ? { mode, templateId: ref } : { mode, category: ref }
}
const HOW = { random: 'สุ่ม', fixed: 'ตามระดับ', person: 'ตั้งเฉพาะคน' }

function formatDate(iso) {
  if (!iso) return '-'
  const [, m, d] = iso.split('-').map(Number)
  return new Date(2000, m - 1, d).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
}

export default function AdminRules() {
  const [templates, setTemplates] = useState(null)
  const [rules, setRules] = useState(null)
  const [people, setPeople] = useState(null)
  const [note, setNote] = useState('')
  const [open, setOpen] = useState(null) // person whose card preview is open

  useEffect(() => {
    Promise.all([getTemplates(), getRules(), getPeople()]).then(([t, r, p]) => {
      setTemplates(t)
      setRules(r)
      setPeople(p)
    })
  }, [])

  if (!templates) return <div className="center">กำลังโหลด…</div>

  const flash = (text) => {
    setNote(text)
    setTimeout(() => setNote(''), 1800)
  }
  const setRule = async (level, value) => {
    const next = { ...rules, [level]: fromValue(value) }
    setRules(next)
    await saveRules(next)
    flash('บันทึกกติกาแล้ว')
  }
  const updatePerson = async (id, patch) => {
    const next = people.map((p) => (p.id === id ? { ...p, ...patch } : p))
    setPeople(next)
    await savePeople(next)
    flash('บันทึกแล้ว')
  }

  const ruleOptions = (
    <>
      <optgroup label="สุ่ม (แต่ละคนได้ไม่ซ้ำกัน)">
        {CATEGORIES.filter((c) => c.id !== 'brand').map((c) => (
          <option key={c.id} value={`random:${c.id}`}>
            สุ่มจากกลุ่ม{c.label} ({templates.filter((t) => (t.category || 'general') === c.id).length} แบบ)
          </option>
        ))}
      </optgroup>
      <optgroup label="ใช้ template เดิมทุกครั้ง">
        {templates.map((t) => <option key={t.id} value={`fixed:${t.id}`}>{t.name}</option>)}
      </optgroup>
    </>
  )

  return (
    <div className="rules">
      <section className="card-box">
        <div className="box-head">
          <h2>กติกาตามระดับตำแหน่ง</h2>
          <span className="admin-note" role="status">{note}</span>
        </div>
        <p className="muted">
          ตั้งครั้งเดียว ระบบเลือกให้ทุกคนอัตโนมัติ แบบ “สุ่ม” จะให้แต่ละคนได้ข้อความไม่เหมือนกัน และคนเดิมได้แบบเดิมตลอดปีนั้น
          ส่วนผู้บริหารเลือกเป็นแบบทางการตายตัวได้
        </p>
        <div className="rule-rows">
          {LEVELS.map((l) => (
            <label key={l.id} className="rule-row">
              <span className="rule-level">{l.label}</span>
              <select value={toValue(rules[l.id] ?? { mode: 'random', category: 'general' })} onChange={(e) => setRule(l.id, e.target.value)}>
                {ruleOptions}
              </select>
            </label>
          ))}
        </div>
      </section>

      <section className="card-box">
        <div className="box-head"><h2>พนักงานที่มีวันเกิด</h2></div>
        <p className="muted">ดูว่าแต่ละคนจะได้ template ไหน หรือเลือกให้เฉพาะคนได้ (ตัวอย่างชื่อ A–H)</p>
        <div className="scroll">
          <table className="people stack">
            <thead>
              <tr><th>ชื่อ</th><th>วันเกิด</th><th>ระดับ</th><th>ตั้งเฉพาะคน</th><th>จะได้ template</th></tr>
            </thead>
            <tbody>
              {people.map((p) => {
                const { template, how } = pickTemplate(p, templates, rules)
                return (
                  <tr key={p.id}>
                    <td data-l="ชื่อ"><span className="dot" style={{ background: p.favoriteColor }} />{p.nickname}</td>
                    <td data-l="วันเกิด" className="nowrap">{formatDate(p.birthday)}</td>
                    <td data-l="ระดับ">
                      <select aria-label={`ระดับของ ${p.nickname}`} value={p.level} onChange={(e) => updatePerson(p.id, { level: e.target.value })}>
                        {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                      </select>
                    </td>
                    <td data-l="ตั้งเฉพาะคน">
                      <select aria-label={`template ของ ${p.nickname}`} value={p.templateId || ''} onChange={(e) => updatePerson(p.id, { templateId: e.target.value })}>
                        <option value="">ตามกติการะดับ</option>
                        {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </td>
                    <td data-l="จะได้">
                      <button className="link" onClick={() => setOpen(open === p.id ? null : p.id)}>
                        {template?.name ?? '-'}
                      </button>
                      <em className={`how ${how}`}>{HOW[how]}</em>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {open && (() => {
          const p = people.find((x) => x.id === open)
          const { template } = pickTemplate(p, templates, rules)
          return template ? (
            <div className="greeting-card inline">
              <div className="card-title">สุขสันต์วันเกิด</div>
              <div className="card-name">{p.nickname}</div>
              <p className="card-message">{fillTemplate(template.message, p.nickname)}</p>
              <div className="card-sign">{template.signedBy}</div>
            </div>
          ) : null
        })()}
      </section>
    </div>
  )
}
