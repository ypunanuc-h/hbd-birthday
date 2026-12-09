// The Fitwhey birthday figure for the anniversary finale: a strong white figure
// in red shorts whose head is the round Fitwhey logo. Drawn as one opaque
// silhouette (an outline layer under a fill layer) so the arms read as one
// solid body with no see-through seams. Coordinates are in a 700x1000 box;
// the arms hang from the shoulders at (470,335) and its mirror (230,335).
// The same code drives the interactive page and the video.

export const RED = '#D7141A'
const RIM = '#d9cbb9'
const FILL = '#fbf7f1'
const SHADE = '#ece2d5'
// Words on the biceps, two lines each, curved along the muscle.
export const WORD_R = ['โคตร', 'รักครับ'] // first bicep (screen right)
export const WORD_L = ['วันเกิด', 'Fitwhey'] // second bicep (screen left)
// Each line runs along an arc over the bicep: radius and the longest it may be
// (kept within the upper arm, which is 170 px long).
const LINES = [{ R: 140, max: 150 }, { R: 106, max: 118 }]
const ARC_DROP = 118 // the arcs' centre sits this far below the bicep's centre

const lerp = (a, b, k) => a + (b - a) * k

function armLayer(sid, rim) {
  const col = rim ? RIM : FILL
  const cap = (d, w) => `<path d="${d}" stroke="${col}" stroke-width="${rim ? w + 9 : w}" stroke-linecap="round" fill="none"/>`
  const circ = (cx, r) => `<circle cx="${cx}" cy="0" r="${rim ? r + 4.5 : r}" fill="${col}"/>`
  const bicep = `<ellipse class="${sid}-bi${rim ? '-rim' : ''}" cx="86" cy="-16" rx="${rim ? 88.5 : 84}" ry="${rim ? 18.5 : 14}" fill="${col}"/>`
  const upperShade = rim ? '' : `<path d="M8 21 L164 21" stroke="${SHADE}" stroke-width="20" stroke-linecap="round"/>`
  const bicepShine = rim ? '' : `<ellipse class="${sid}-hi" cx="64" cy="-22" rx="26" ry="6" fill="#ffffff" opacity=".85"/>`
  const foreShade = rim ? '' : `<path d="M8 17 L144 17" stroke="${SHADE}" stroke-width="18" stroke-linecap="round"/>`
  const knuckles = rim ? '' : [-22, -7, 8, 23].map((d) => `<path d="M190 ${d} l14 2" stroke="${RIM}" stroke-width="3" stroke-linecap="round"/>`).join('')
  return `<g class="${sid}-ua" transform="translate(470 335) rotate(80)">${circ(0, 50)}${cap('M0 0 L170 0', 74)}${upperShade}${bicep}${bicepShine}` +
    `<g class="${sid}-fa" transform="translate(170 0) rotate(0)">${cap('M0 0 L150 0', 64)}${foreShade}${circ(172, 44)}${knuckles}</g></g>`
}

export function markup(sid) {
  const legs = (rim) => [['M300 650 L292 985'], ['M400 650 L408 985']].map(([d]) =>
    `<path d="${d}" stroke="${rim ? RIM : FILL}" stroke-width="${rim ? 93 : 84}" stroke-linecap="round" fill="none"/>`).join('')
  const mirror = (s) => `<g transform="translate(700 0) scale(-1 1)">${s}</g>`
  return `<svg width="700" height="1000" viewBox="0 0 700 1000" style="position:absolute;left:0;top:0;overflow:visible">` +
    `<defs><linearGradient id="${sid}-torso" x1="0" x2="1"><stop offset="0" style="stop-color:${SHADE}"/><stop offset=".35" style="stop-color:${FILL}"/><stop offset=".7" style="stop-color:${FILL}"/><stop offset="1" style="stop-color:${SHADE}"/></linearGradient></defs>` +
    `<ellipse cx="350" cy="990" rx="210" ry="16" fill="rgba(61,34,16,.16)"/>` +
    legs(true) + legs(false) +
    `<path d="M330 660 L326 975 M430 660 L434 975" stroke="${SHADE}" stroke-width="20" stroke-linecap="round"/>` +
    `<rect x="310" y="236" width="80" height="80" rx="24" fill="${RIM}"/><rect x="314" y="240" width="72" height="74" rx="22" fill="${FILL}"/>` +
    `<path d="M215 350 Q205 300 265 290 L435 290 Q495 300 485 350 L462 660 Q350 700 238 660 Z" fill="url(#${sid}-torso)" stroke="${RIM}" stroke-width="8" stroke-linejoin="round"/>` +
    `<path d="M268 405 Q310 434 344 410 M356 410 Q390 434 432 405" stroke="${RIM}" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    `<path d="M350 455 L350 600 M318 500 Q350 510 382 500 M320 550 Q350 560 380 550" stroke="${SHADE}" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    `<path d="M234 628 Q350 664 466 628 L480 770 L370 780 L350 712 L330 780 L220 770 Z" fill="${RED}"/>` +
    `<path d="M240 640 Q350 674 460 640" stroke="#ffffff" stroke-width="6" opacity=".85" fill="none"/>` +
    mirror(armLayer(sid, true)) + armLayer(sid, true) + mirror(armLayer(sid, false)) + armLayer(sid, false) +
    `</svg>` +
    `<div class="${sid}-head" style="position:absolute;left:225px;top:52px;width:250px;height:250px;border-radius:50%;border:8px solid #ffffff;background-color:${RED};background-size:118%;background-position:center;box-shadow:0 14px 30px rgba(60,20,10,.3)"></div>` +
    `<svg class="${sid}-hat" width="130" height="140" viewBox="0 0 140 150" style="position:absolute;left:285px;top:-70px;overflow:visible;transform-origin:65px 140px"><path d="M10 140 L70 4 L130 140 Z" fill="#E9B949"/><path d="M40 72 L100 72 M25 106 L115 106" stroke="${RED}" stroke-width="8"/><path d="M10 140 Q70 152 130 140" stroke="#ffffff" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="70" cy="4" r="13" fill="#ffffff"/></svg>` +
    [['r', WORD_R, 700], ['l', WORD_L, 800]].map(([side, lines, weight]) =>
      `<div class="${sid}-word ${sid}-word-${side}" style="position:absolute;left:0;top:0;opacity:0;font-weight:${weight};font-size:28px;line-height:1.2;color:${RED}">` +
      lines.map((l, i) => `<div class="${sid}-line ${sid}-line-${i}" style="position:absolute;left:0;top:0;white-space:nowrap">${l}</div>`).join('') + `</div>`).join('')
}

// Find the parts once. Each line is split into letters (grapheme clusters, so
// Thai vowels and tone marks stay on their consonant), measured, and laid out
// along its arc, shrunk if it would run longer than the arm allows.
const graphemes = (text) => (typeof Intl !== 'undefined' && Intl.Segmenter
  ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(text)].map((x) => x.segment)
  : [...text])
function curve(word) {
  return [...word.querySelectorAll('[class*="-line-"]')].map((line, i) => {
    const parts = graphemes(line.textContent)
    line.textContent = ''
    const spans = parts.map((g) => {
      const sp = document.createElement('span')
      sp.textContent = g
      sp.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;white-space:pre'
      line.appendChild(sp)
      return sp
    })
    const widths = spans.map((sp) => sp.offsetWidth || 17)
    const total = widths.reduce((a, b) => a + b, 0)
    const { R, max } = LINES[i]
    const k = Math.min(1, max / total)
    // slot angles for a list of widths, laid end to end and centred
    const slots = (ws) => { let at = (-total * k) / 2; return ws.map((w) => { const mid = at + (w * k) / 2; at += w * k; return mid / R }) }
    // the mirrored arm reads in reverse slot order, so its slots are laid out
    // from the reversed widths (letter i sits in slot n-1-i)
    return { spans, phis: slots(widths), phisRev: slots([...widths].reverse()), R, k }
  })
}
export function bind(root, sid, logoUrl) {
  const qa = (s) => [...root.querySelectorAll(s)]
  const q = (s) => root.querySelector(s)
  const B = {
    ua: qa(`.${sid}-ua`), fa: qa(`.${sid}-fa`), bi: qa(`.${sid}-bi`), biRim: qa(`.${sid}-bi-rim`), hi: qa(`.${sid}-hi`),
    head: q(`.${sid}-head`), hat: q(`.${sid}-hat`), wordR: q(`.${sid}-word-r`), wordL: q(`.${sid}-word-l`),
  }
  if (logoUrl) B.head.style.backgroundImage = `url(${JSON.stringify(logoUrl)})`
  B.curveR = curve(B.wordR)
  B.curveL = curve(B.wordL)
  return B
}

// Arms from hanging (k 0) to a double-biceps flex (k 1); bulge 0..1 swells the biceps.
export function pose(B, k, bulge) {
  const a = lerp(80, -14, k)
  const b = lerp(0, -100, k)
  const ry = 14 + 30 * bulge
  const cy = -16 - 12 * bulge
  B.ua.forEach((g) => g.setAttribute('transform', `translate(470 335) rotate(${a.toFixed(2)})`))
  B.fa.forEach((g) => g.setAttribute('transform', `translate(170 0) rotate(${b.toFixed(2)})`))
  B.bi.forEach((e) => { e.setAttribute('ry', ry.toFixed(1)); e.setAttribute('cy', cy.toFixed(1)) })
  B.biRim.forEach((e) => { e.setAttribute('ry', (ry + 4.5).toFixed(1)); e.setAttribute('cy', cy.toFixed(1)) })
  B.hi.forEach((e) => { e.setAttribute('cy', (cy - ry * 0.55).toFixed(1)) })
  return { a, cy }
}

// The words ride the biceps, each letter on its arc: right arm as drawn, left
// arm mirrored about x=350 (letters re-ordered so both read left to right).
function placeLetters(lines, a, cy, side, pop) {
  const ar = (a * Math.PI) / 180, c = Math.cos(ar), s = Math.sin(ar), sc = 0.55 + 0.45 * pop
  lines.forEach(({ spans, phis, phisRev, R, k }) => {
    const n = spans.length
    spans.forEach((sp, i) => {
      const phi = side === 'r' ? phis[i] : phisRev[n - 1 - i]
      // point on the arc in the arm's own frame, then into the figure's box
      const lx = 86 + R * Math.sin(phi), ly = cy + ARC_DROP - R * Math.cos(phi)
      let x = 470 + lx * c - ly * s, y = 335 + lx * s + ly * c, rot = a + (phi * 180) / Math.PI
      if (side === 'l') { x = 700 - x; rot = -rot }
      sp.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(k * sc).toFixed(4)}) translate(-50%,-50%)`
    })
  })
}
export function placeWords(B, a, cy, showR, showL) {
  B.wordR.style.opacity = Math.min(1, showR * 1.6).toFixed(3)
  B.wordL.style.opacity = Math.min(1, showL * 1.6).toFixed(3)
  placeLetters(B.curveR, a, cy, 'r', showR)
  placeLetters(B.curveL, a, cy, 'l', showL)
}

// Where a word sits on the 1920x1080 stage at full flex, for aiming the camera.
// ox, oy: where the figure's 700x1000 box is placed on the stage.
export function wordSpot(side, ox = 610, oy = 120) {
  const a = (-14 * Math.PI) / 180
  const lx = 86, ly = -36
  const x = lx * Math.cos(a) - ly * Math.sin(a)
  const y = lx * Math.sin(a) + ly * Math.cos(a)
  return side === 'r' ? [ox + 470 + x, oy + 335 + y] : [ox + 230 - x, oy + 335 + y]
}
