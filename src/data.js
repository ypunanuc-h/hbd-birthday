// Data layer. Phase 1 uses sample data kept in localStorage so the wish page,
// the birthday page and the HR admin page work together in one browser.
// Later this file will call the Google Apps Script web app instead (same
// function names), reading the sheets described in hbd-data-sample.xlsx.

// ---------- reference lists ----------
export const LEVELS = [
  { id: 'staff', label: 'พนักงานทั่วไป' },
  { id: 'manager', label: 'ผู้จัดการ' },
  { id: 'clevel', label: 'ผู้บริหาร (C-level)' },
]
export const CATEGORIES = [
  { id: 'general', label: 'ทั่วไป' },
  { id: 'formal', label: 'ทางการ' },
  { id: 'brand', label: 'แบรนด์ถึงลูกค้า' },
]

// ---------- sample data (names are placeholders A, B, C …) ----------
const SEED_PEOPLE = [
  { id: 'demo', nickname: 'A', birthday: '1994-12-08', level: 'staff', favoriteColor: '#7BC8A4', email: 'a@example.com', templateId: '' },
  { id: 'b002', nickname: 'B', birthday: '1991-12-15', level: 'staff', favoriteColor: '#F6B8C8', email: 'b@example.com', templateId: '' },
  { id: 'b003', nickname: 'C', birthday: '1985-01-03', level: 'manager', favoriteColor: '#A9D8E8', email: 'c@example.com', templateId: '' },
  { id: 'b004', nickname: 'D', birthday: '1978-01-20', level: 'clevel', favoriteColor: '#C9B6E8', email: 'd@example.com', templateId: '' },
  { id: 'b005', nickname: 'E', birthday: '1997-12-08', level: 'staff', favoriteColor: '#FBD78B', email: 'e@example.com', templateId: '' },
  { id: 'b006', nickname: 'F', birthday: '1993-12-24', level: 'staff', favoriteColor: '#9FD6B0', email: 'f@example.com', templateId: '' },
  { id: 'b007', nickname: 'G', birthday: '1989-12-31', level: 'manager', favoriteColor: '#F6C1A4', email: 'g@example.com', templateId: '' },
  { id: 'b008', nickname: 'H', birthday: '1996-02-14', level: 'staff', favoriteColor: '#F28FA8', email: 'h@example.com', templateId: '' },
]

// message is optional (empty string when the sender left it blank).
const SEED_REACTIONS = [
  { type: 'cake', fromName: 'B', message: 'สุขสันต์วันเกิดนะ ขอให้ปีนี้ได้พักผ่อนเยอะๆ' },
  { type: 'cake', fromName: 'C', message: '' },
  { type: 'cake', fromName: 'D', message: 'ขอบคุณที่ช่วยกันมาตลอดปี HBD!' },
  { type: 'congrats', fromName: 'E', message: 'ขอให้ปังๆ ทั้งงานและเรื่องส่วนตัวเลย' },
  { type: 'hug', fromName: 'F', message: 'กอดแน่นๆ ขอให้มีความสุขมากๆ นะ' },
  { type: 'hug', fromName: 'G', message: '' },
  { type: 'hug', fromName: 'H', message: 'มีอะไรให้ช่วยบอกได้เสมอ สุขสันต์วันเกิด!' },
]

// Special one-off pages (not in the people list): always open, with their own
// card text and a finale. /b/fitwhey is the company's anniversary.
const SPECIAL = {
  fitwhey: {
    id: 'fitwhey', nickname: 'Fitwhey', favoriteColor: '#D7141A', finale: 'fitwhey',
    cardTitle: 'ขอบคุณลูกค้าทุกคน', templateId: 't6',
    // no wish page and no hugs: a fixed cake and confetti instead of reactions
    noWishes: true, layers: 3, confettiLevel: 3,
    letterLabel: 'Fitwhey', // the letter is from Fitwhey to its customers, so no "ถึง"
    theme: 'gym', // Fitwhey sells whey and gym equipment: the room is a gym
  },
}

// Greeting templates shown on the card BDG opens first. {ชื่อ} (or {name}) is
// replaced with the nickname. category decides which random pool they join.
// The first letter BDG opens comes from the HR team only, so every staff
// template is signed by HR (friends write their own wishes on the wish page).
const SEED_TEMPLATES = [
  { id: 't1', name: 'อบอุ่น', category: 'general', signedBy: 'ทีม HR',
    message: 'สุขสันต์วันเกิดนะ {ชื่อ} ขอบคุณที่เป็นส่วนหนึ่งของทีม ขอให้ปีนี้เต็มไปด้วยเรื่องดีๆ และมีเวลาให้ตัวเองมากขึ้น' },
  { id: 't2', name: 'สั้นกระชับ', category: 'general', signedBy: 'ทีม HR',
    message: 'Happy Birthday {ชื่อ}! ขอให้มีความสุขมากๆ สุขภาพแข็งแรง และสนุกกับงานทุกวัน' },
  { id: 't3', name: 'สนุกสนาน', category: 'general', signedBy: 'ทีม HR',
    message: 'เค้กมาแล้ว เทียนก็พร้อมแล้ว! สุขสันต์วันเกิด {ชื่อ} ปีนี้ขอให้ปังทุกเรื่อง ทั้งงานและเรื่องส่วนตัว' },
  { id: 't4', name: 'ทางการ (ผู้จัดการ)', category: 'formal', signedBy: 'ทีม HR',
    message: 'เนื่องในโอกาสวันคล้ายวันเกิดของคุณ{ชื่อ} ทีม HR ขออวยพรให้มีสุขภาพแข็งแรง และประสบความสำเร็จในทุกสิ่งที่มุ่งหวัง ขอบคุณสำหรับการดูแลทีมเสมอมา' },
  { id: 't5', name: 'ทางการ (ผู้บริหาร)', category: 'formal', signedBy: 'ฝ่ายทรัพยากรบุคคล',
    message: 'ในนามของฝ่ายทรัพยากรบุคคล ขอแสดงความยินดีเนื่องในวันคล้ายวันเกิดของคุณ{ชื่อ} ขอให้มีพลานามัยสมบูรณ์ และนำพาองค์กรสู่ความสำเร็จต่อไป' },
  // Brand to customers: used by the Fitwhey anniversary page (/b/fitwhey).
  { id: 't6', name: 'Fitwhey ขอบคุณลูกค้า (วันครบรอบ)', category: 'brand', signedBy: 'ด้วยรักและขอบคุณ จาก Fitwhey',
    message: 'ขอบคุณลูกค้าทุกคนที่อยู่เคียงข้างและสนับสนุน {ชื่อ} มาตลอด ทุกการเลือกของคุณคือแรงที่ทำให้เราเติบโตมาถึงวันนี้ ปีต่อจากนี้ {ชื่อ} จะก้าวต่อไปอย่างแข็งแรงกว่าเดิม เพื่อดูแลสุขภาพของทุกคนให้ดียิ่งขึ้น' },
]

// Which template each level gets: random from a category pool, or one fixed template.
const SEED_RULES = {
  staff: { mode: 'random', category: 'general' },
  manager: { mode: 'random', category: 'formal' },
  clevel: { mode: 'fixed', templateId: 't5' },
}

// When pages open and which emails go out (saved now; sending starts in Phase 2).
const SEED_SETTINGS = {
  openTime: '09:00', // BDG page opens on the birthday at this time
  inviteDaysBefore: 3, // colleagues get the wish link this many days before
  openDays: 7, // BDG page stays open this many days
  emailBdg: true, // email BDG their link when the page opens
  emailInvite: true, // email colleagues the wish link
  inviteTo: 'team', // 'team' | 'company'
  emailReminder: false, // remind colleagues once more on the birthday morning
}

// ---------- storage ----------
// v2: names became placeholders (A, B, C …) and reactions gained a message,
// so older test data saved in the browser is ignored.
const key = (id) => `hbd-reactions-v2-${id}`
const TEMPLATES_KEY = 'hbd-templates-v4' // v4: the first letter is from the HR team only (t3-t5 re-signed)
const PEOPLE_KEY = 'hbd-people-v2' // v2: birthdays carry the birth year, more sample people
const RULES_KEY = 'hbd-template-rules'
const SETTINGS_KEY = 'hbd-settings'

// localStorage can be missing or throw (private mode, sandboxed frames).
function load(k, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(k) || 'null')
    return v ?? fallback
  } catch {
    return fallback
  }
}
function save(k, value) {
  try {
    localStorage.setItem(k, JSON.stringify(value))
  } catch {
    /* ignore: the page still works for this visit */
  }
}

export function fillTemplate(message, nickname) {
  return message.replaceAll('{ชื่อ}', nickname).replaceAll('{name}', nickname)
}

export const getTemplates = async () => load(TEMPLATES_KEY, SEED_TEMPLATES)
export const saveTemplates = async (list) => save(TEMPLATES_KEY, list)
export const getPeople = async () => load(PEOPLE_KEY, SEED_PEOPLE)
export const savePeople = async (list) => save(PEOPLE_KEY, list)
export const getRules = async () => ({ ...SEED_RULES, ...load(RULES_KEY, {}) })
export const saveRules = async (rules) => save(RULES_KEY, rules)
export const getSettings = async () => ({ ...SEED_SETTINGS, ...load(SETTINGS_KEY, {}) })
export const saveSettings = async (s) => save(SETTINGS_KEY, s)

export async function resetDemoData() {
  try {
    ;[TEMPLATES_KEY, PEOPLE_KEY, RULES_KEY, SETTINGS_KEY].forEach((k) => localStorage.removeItem(k))
    SEED_PEOPLE.forEach((p) => localStorage.removeItem(key(p.id)))
  } catch {
    /* ignore */
  }
}

// Small stable hash, so "random" gives each person the same template all year
// (reloading the page doesn't change it) but differs between people and years.
function hash(str) {
  let h = 2166136261
  for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  return h >>> 0
}

// Decide a person's template: personal choice > level rule (fixed or random pool).
// Random picks are keyed on the person and the year of the birthday.
// Returns { template, how } where how is 'person' | 'fixed' | 'random'.
export function pickTemplate(person, templates, rules, year = new Date().getFullYear()) {
  const byId = (id) => templates.find((t) => t.id === id)
  if (person.templateId && byId(person.templateId)) return { template: byId(person.templateId), how: 'person' }
  const rule = rules[person.level] ?? { mode: 'random', category: 'general' }
  if (rule.mode === 'fixed' && byId(rule.templateId)) return { template: byId(rule.templateId), how: 'fixed' }
  const category = rule.mode === 'random' ? rule.category : 'general'
  let pool = templates.filter((t) => t.category === category)
  if (!pool.length) pool = templates
  if (!pool.length) return { template: null, how: 'random' }
  return { template: pool[hash(`${person.id}-${year}`) % pool.length], how: 'random' }
}

// The system opens and closes the pages by itself, from Settings:
//   inviteAt  wish link (/w) opens and colleagues are invited
//   openAt    birthday page (/b) opens, on the birthday at openTime
//   closeAt   both links stop working (they show "หมดอายุ")
// Birthdays are stored with the birth year; the window uses this year's date.
export function scheduleFor(person, settings, year = new Date().getFullYear()) {
  const [, m, d] = person.birthday.split('-').map(Number)
  const [hh, mm] = (settings.openTime || '09:00').split(':').map(Number)
  const at = (offsetDays) => new Date(year, m - 1, d + offsetDays, hh, mm)
  return { day: new Date(year, m - 1, d), inviteAt: at(-settings.inviteDaysBefore), openAt: at(0), closeAt: at(settings.openDays) }
}

// The coming (or current) birthday: this year's, or next year's once this
// year's window has closed.
export function currentWindow(person, settings, now = new Date()) {
  const w = scheduleFor(person, settings, now.getFullYear())
  return now >= w.closeAt ? scheduleFor(person, settings, now.getFullYear() + 1) : w
}

// The demo stays open so it can always be tried.
function windowStatus(person, w, start) {
  if (person.id === 'demo') return 'open'
  const now = new Date()
  if (now < w[start]) return 'before'
  if (now >= w.closeAt) return 'closed'
  return 'open'
}

export async function getBirthday(id) {
  if (SPECIAL[id]) {
    // Special pages take their card text from a template, so HR can edit it.
    const sp = SPECIAL[id]
    const t = (await getTemplates()).find((x) => x.id === sp.templateId)
    return {
      ...sp,
      hrMessage: t ? fillTemplate(t.message, sp.nickname) : `ขอบคุณจาก ${sp.nickname}`,
      signedBy: t?.signedBy || sp.nickname,
      pageStatus: 'open', wishStatus: sp.noWishes ? 'none' : 'open',
    }
  }
  const people = await getPeople()
  const person = people.find((p) => p.id === id)
  if (!person) return null
  const w = currentWindow(person, await getSettings())
  const { template: t } = pickTemplate(person, await getTemplates(), await getRules(), w.day.getFullYear())
  return {
    ...person,
    hrMessage: t ? fillTemplate(t.message, person.nickname) : `สุขสันต์วันเกิด ${person.nickname}`,
    signedBy: t?.signedBy || 'ทีม HR',
    pageStatus: windowStatus(person, w, 'openAt'), // birthday page
    wishStatus: windowStatus(person, w, 'inviteAt'), // wish page
    window: w,
  }
}

export async function getReactions(id) {
  if (SPECIAL[id]?.noWishes) return []
  return load(key(id), id === 'demo' ? SEED_REACTIONS : [])
}

export const MESSAGE_MAX = 200

export async function addReaction(id, type, fromName, message = '') {
  const list = await getReactions(id)
  save(key(id), [
    ...list,
    { type, fromName: fromName.trim().slice(0, 20), message: message.trim().slice(0, MESSAGE_MAX) },
  ])
}

// Scene rules (numbers are proposals from the plan, easy to tune here).
export const RULES = {
  baseLayers: 2,
  maxLayers: 6,
  cakesPerLayer: 3, // +1 layer for every 3 cake reactions
  maxHuggers: 8,
}

export function summarize(reactions) {
  const count = (t) => reactions.filter((r) => r.type === t).length
  const cake = count('cake')
  const congrats = count('congrats')
  const huggers = reactions.filter((r) => r.type === 'hug')
  return {
    layers: Math.min(RULES.maxLayers, RULES.baseLayers + Math.floor(cake / RULES.cakesPerLayer)),
    confettiLevel: congrats === 0 ? 0 : congrats < 5 ? 1 : congrats < 15 ? 2 : 3,
    huggers: huggers.slice(0, RULES.maxHuggers),
    messages: reactions.filter((r) => r.message),
    extraHuggers: Math.max(0, huggers.length - RULES.maxHuggers),
  }
}
