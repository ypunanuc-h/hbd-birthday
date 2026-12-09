import { useEffect, useRef, useState } from 'react'
import {
  CATEGORIES, LEVELS, fillTemplate, getPeople, getRules, getTemplates, savePeople, saveRules, saveTemplates,
} from './data.js'

// Tab 1: write the greeting templates. {ชื่อ} becomes the birthday person's
// nickname. Category decides which random pool a template belongs to.
const SAMPLE_NAME = 'A'
const PLACEHOLDER = '{ชื่อ}'
const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id

const blank = () => ({
  id: `t${Date.now()}`, name: 'Template ใหม่', category: 'general', message: `สุขสันต์วันเกิด ${PLACEHOLDER} `, signedBy: 'ทีม HR',
})

export default function AdminTemplates() {
  const [list, setList] = useState(null)
  const [rules, setRules] = useState(null)
  const [people, setPeople] = useState([])
  const [selId, setSelId] = useState(null)
  const [draft, setDraft] = useState(null)
  const [note, setNote] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const msgRef = useRef(null)

  useEffect(() => {
    Promise.all([getTemplates(), getRules(), getPeople()]).then(([l, r, p]) => {
      setList(l)
      setRules(r)
      setPeople(p)
      setSelId(l[0]?.id ?? null)
      setDraft(l[0] ? { ...l[0] } : null)
    })
  }, [])

  if (!list) return <div className="center">กำลังโหลด…</div>

  const saved = list.find((t) => t.id === selId)
  const dirty = draft && saved && JSON.stringify(draft) !== JSON.stringify(saved)
  const isNew = draft && !saved

  // where the selected template is pinned (fixed rule or a person's own choice)
  const usedBy = saved
    ? [
        ...LEVELS.filter((l) => rules[l.id]?.mode === 'fixed' && rules[l.id].templateId === saved.id).map((l) => l.label),
        ...people.filter((p) => p.templateId === saved.id).map((p) => p.nickname),
      ]
    : []

  const flash = (text) => {
    setNote(text)
    setTimeout(() => setNote(''), 2200)
  }
  const persist = async (next) => {
    setList(next)
    await saveTemplates(next)
  }
  const pick = (t) => {
    setSelId(t?.id ?? null)
    setDraft(t ? { ...t } : null)
    setConfirmDelete(false)
  }
  const addNew = () => {
    const t = blank()
    setSelId(t.id)
    setDraft(t)
    setConfirmDelete(false)
  }
  const saveDraft = async () => {
    const clean = { ...draft, name: draft.name.trim() || 'ไม่มีชื่อ', signedBy: draft.signedBy.trim() }
    await persist(isNew ? [...list, clean] : list.map((t) => (t.id === clean.id ? clean : t)))
    setDraft(clean)
    flash('บันทึกแล้ว')
  }
  const remove = async () => {
    const next = list.filter((t) => t.id !== selId)
    await persist(next)
    // anyone pinned to this template goes back to random from its category
    const nextRules = { ...rules }
    LEVELS.forEach((l) => {
      if (nextRules[l.id]?.mode === 'fixed' && nextRules[l.id].templateId === selId) {
        nextRules[l.id] = { mode: 'random', category: saved.category || 'general' }
      }
    })
    const nextPeople = people.map((p) => (p.templateId === selId ? { ...p, templateId: '' } : p))
    setRules(nextRules)
    setPeople(nextPeople)
    await saveRules(nextRules)
    await savePeople(nextPeople)
    pick(next[0])
    flash('ลบแล้ว')
  }
  const insertName = () => {
    const el = msgRef.current
    const at = el ? el.selectionStart : draft.message.length
    setDraft({ ...draft, message: draft.message.slice(0, at) + PLACEHOLDER + draft.message.slice(at) })
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      el.setSelectionRange(at + PLACEHOLDER.length, at + PLACEHOLDER.length)
    })
  }

  return (
    <div className="admin-body">
      <aside className="tpl-list">
        {CATEGORIES.map((c) => (
          <div key={c.id} className="tpl-group">
            <div className="tpl-group-label">กลุ่ม{c.label}</div>
            {list.filter((t) => (t.category || 'general') === c.id).map((t) => (
              <button key={t.id} className={t.id === selId ? 'tpl on' : 'tpl'} onClick={() => pick(t)}>
                <span className="tpl-name">{t.name}</span>
                <span className="tpl-snip">{fillTemplate(t.message, SAMPLE_NAME)}</span>
              </button>
            ))}
          </div>
        ))}
        {isNew && (
          <button className="tpl on">
            <span className="tpl-name">{draft.name || 'Template ใหม่'} <em className="new">ยังไม่บันทึก</em></span>
          </button>
        )}
        <button className="tpl-add" onClick={addNew}>+ เพิ่ม template</button>
      </aside>

      {draft ? (
        <section className="tpl-edit">
          <div className="two">
            <label>
              ชื่อ template
              <input value={draft.name} maxLength={40} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <label>
              กลุ่ม
              <select value={draft.category || 'general'} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
          </div>
          <label>
            ข้อความ
            <textarea ref={msgRef} rows={5} maxLength={300} value={draft.message}
              onChange={(e) => setDraft({ ...draft, message: e.target.value })} />
          </label>
          <div className="row">
            <button className="chip" onClick={insertName}>+ แทรก {PLACEHOLDER}</button>
            <small>{draft.message.length}/300 ตัวอักษร</small>
            {!draft.message.includes('{ชื่อ}') && !draft.message.includes('{name}') && (
              <small className="warn">ยังไม่มีชื่อคนวันเกิดในข้อความ</small>
            )}
          </div>
          <label>
            ลงชื่อ
            <input value={draft.signedBy} maxLength={40} onChange={(e) => setDraft({ ...draft, signedBy: e.target.value })} />
          </label>

          <div className="preview-label">ตัวอย่างการ์ด (ชื่อตัวอย่าง: {SAMPLE_NAME}) · กลุ่ม{catLabel(draft.category)}</div>
          <div className="greeting-card inline">
            <div className="card-sparkle">✦</div>
            <div className="card-title">สุขสันต์วันเกิด</div>
            <div className="card-name">{SAMPLE_NAME}</div>
            <p className="card-message">{fillTemplate(draft.message, SAMPLE_NAME)}</p>
            <div className="card-sign">{draft.signedBy}</div>
          </div>

          <div className="actions">
            <button className="primary" onClick={saveDraft} disabled={!isNew && !dirty}>บันทึก</button>
            {!isNew && list.length > 1 && !confirmDelete && (
              <button className="danger" onClick={() => setConfirmDelete(true)}>ลบ</button>
            )}
            {isNew && <button onClick={() => pick(list[0])}>ยกเลิก</button>}
            <span className="admin-note" role="status">{note}</span>
          </div>
          {confirmDelete && (
            <div className="confirm">
              <span>
                ลบ “{saved.name}” จริงไหม?
                {usedBy.length > 0 && ` ตอนนี้ตั้งไว้ให้ ${usedBy.join(', ')} ถ้าลบจะเปลี่ยนไปสุ่มจากกลุ่ม${catLabel(saved.category)}แทน`}
              </span>
              <button className="danger" onClick={remove}>ลบเลย</button>
              <button onClick={() => setConfirmDelete(false)}>ยกเลิก</button>
            </div>
          )}
          {dirty && <small className="hint-text">มีการแก้ไขที่ยังไม่บันทึก</small>}
        </section>
      ) : (
        <section className="tpl-edit empty">ยังไม่มี template กด “เพิ่ม template” เพื่อเริ่ม</section>
      )}
    </div>
  )
}
