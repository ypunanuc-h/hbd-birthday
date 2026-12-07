// Data layer. Phase 1 uses sample data kept in localStorage so the wish page
// and the birthday page work together in one browser. Later this file will
// call the Google Apps Script web app instead (same function names).

const SAMPLE = {
  demo: {
    id: 'demo',
    nickname: 'มายด์',
    favoriteColor: '#7BC8A4',
    hrMessage:
      'สุขสันต์วันเกิดนะมายด์ ขอบคุณที่เป็นส่วนหนึ่งของทีม ขอให้ปีนี้เต็มไปด้วยเรื่องดีๆ และมีเวลาให้ตัวเองมากขึ้น',
    signedBy: 'ทีม HR',
  },
}

const SEED_REACTIONS = [
  { type: 'cake', fromName: 'ปอ' },
  { type: 'cake', fromName: '' },
  { type: 'cake', fromName: 'นิว' },
  { type: 'congrats', fromName: 'บีม' },
  { type: 'hug', fromName: 'แพร' },
  { type: 'hug', fromName: '' },
  { type: 'hug', fromName: 'ต้น' },
]

const key = (id) => `hbd-reactions-${id}`

export async function getBirthday(id) {
  return SAMPLE[id] ?? null
}

export async function getReactions(id) {
  const stored = JSON.parse(localStorage.getItem(key(id)) || 'null')
  return stored ?? (id === 'demo' ? SEED_REACTIONS : [])
}

export async function addReaction(id, type, fromName) {
  const list = await getReactions(id)
  const next = [...list, { type, fromName: fromName.trim().slice(0, 20) }]
  localStorage.setItem(key(id), JSON.stringify(next))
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
    extraHuggers: Math.max(0, huggers.length - RULES.maxHuggers),
  }
}
