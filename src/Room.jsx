// Warm, cozy room seen from BDG's seat: late-afternoon light through a wooden
// window, a sheer floral curtain, pinned postcards, a trailing plant, a string
// of warm globe lights, a wooden floor with a round rug, and a round walnut
// table with mushroom lamps, flowers, coffee and a notebook. CSS/SVG only.

const POSTCARDS = [
  { x: 80, y: 110, w: 150, h: 108, r: -3, art: 'snow' },
  { x: 250, y: 92, w: 104, h: 136, r: 2, art: 'note' },
  { x: 110, y: 244, w: 118, h: 86, r: 2, art: 'field' },
  { x: 252, y: 252, w: 132, h: 92, r: -2, art: 'kraft' },
  { x: 1430, y: 150, w: 104, h: 140, r: 3, art: 'sunset' },
  { x: 1440, y: 318, w: 96, h: 72, r: -4, art: 'field' },
]

// Warm globe lights hanging in a gentle curve across the wall.
function GlobeLights() {
  const bulbs = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    const x = 40 + t * 1520
    const y = 30 + Math.abs(Math.sin(t * Math.PI * 3)) * 46 // three soft swags
    return [x, y]
  })
  const d = bulbs.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y - 10}`).join(' ')
  return (
    <svg className="globe-lights" width="1600" height="140" viewBox="0 0 1600 140">
      <path d={d} stroke="#6b5442" strokeWidth="2" fill="none" opacity=".6" />
      {bulbs.map(([x, y], i) => (
        <g key={i} style={{ animationDelay: `${(i % 5) * 0.7}s` }} className="bulb">
          <circle cx={x} cy={y + 6} r="22" fill="#ffd58a" opacity=".22" />
          <circle cx={x} cy={y + 6} r="9" fill="#fff1c9" />
          <rect x={x - 3} y={y - 10} width="6" height="8" rx="1" fill="#8a7460" />
        </g>
      ))}
    </svg>
  )
}

function Plant() {
  const leaves = Array.from({ length: 22 }, (_, i) => {
    const vine = i % 3
    const t = Math.floor(i / 3) / 7
    const x = 40 + vine * 70 + Math.sin(t * 6 + vine) * 18
    const y = 20 + t * (260 + vine * 60)
    return { x, y, r: (i * 47) % 360, s: 0.8 + ((i * 13) % 5) / 10 }
  })
  return (
    <svg className="plant" width="260" height="440" viewBox="0 0 260 440">
      {[0, 1, 2].map((v) => (
        <path key={v} d={`M${60 + v * 60} 0 Q${30 + v * 80} ${180 + v * 30} ${46 + v * 70} ${280 + v * 60}`}
          stroke="#6f7f4f" strokeWidth="2" fill="none" />
      ))}
      {leaves.map((l, i) => (
        <ellipse key={i} cx={l.x} cy={l.y} rx={11 * l.s} ry={6 * l.s} fill={i % 2 ? '#8ea06a' : '#a7b784'}
          transform={`rotate(${l.r} ${l.x} ${l.y})`} />
      ))}
    </svg>
  )
}

export function RoomBack() {
  return (
    <>
      <div className="wall" />
      <div className="floor" />
      <div className="rug" />
      <div className="sun-patch" />
      {POSTCARDS.map((p, i) => (
        <div
          key={i}
          className={`postcard art-${p.art}`}
          style={{ left: p.x, top: p.y, width: p.w, height: p.h, transform: `rotate(${p.r}deg)` }}
        >
          <i className="tape" />
        </div>
      ))}
      <div className="window">
        <div className="sky" />
        <div className="tree" />
        <div className="hill hill-back" />
        <div className="hill hill-front" />
        <div className="sill" />
      </div>
      <div className="curtain-rod" />
      <div className="curtain"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
      <Plant />
      <GlobeLights />
    </>
  )
}

function Poppies() {
  const stems = [
    [30, 40, '#e8553e'], [70, 22, '#f07a3a'], [100, 52, '#e8553e'], [48, 70, '#f2c14a'], [88, 84, '#ef6a4a'],
  ]
  return (
    <svg className="poppies" width="160" height="230" viewBox="0 0 160 230">
      {stems.map(([fx, fy], i) => (
        <path key={i} d={`M${52 + i * 4} 150 Q${(60 + fx) / 2} ${(150 + fy) / 2 + 10} ${fx} ${fy}`}
          stroke="#7c9a5c" strokeWidth="3" fill="none" />
      ))}
      {stems.map(([fx, fy, c], i) => (
        <g key={i} transform={`translate(${fx} ${fy}) rotate(${i * 40})`}>
          <ellipse rx="18" ry="14" fill={c} />
          <ellipse rx="12" ry="10" fill="#ffffff" opacity=".18" transform="translate(-5 -4)" />
          <circle r="4" fill="#3d2a1a" />
        </g>
      ))}
      <path d="M40 140 L80 140 L84 222 Q60 230 36 222 Z" fill="#ffffff44" stroke="#ffffff99" strokeWidth="2" />
      <path d="M44 176 L82 176 L84 222 Q60 230 36 222 Z" fill="#d9e6cf55" />
      <path d="M48 148 L46 214" stroke="#ffffffcc" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Cup() {
  return (
    <svg className="obj" width="150" height="90" viewBox="0 0 150 90">
      <ellipse cx="76" cy="75" rx="66" ry="16" fill="#00000026" />
      <ellipse cx="72" cy="70" rx="66" ry="16" fill="#fbf5ea" />
      <ellipse cx="72" cy="68" rx="40" ry="9" fill="#efe4d2" />
      <path d="M44 22 L100 22 L94 64 Q72 72 50 64 Z" fill="#fffaf2" />
      <path d="M100 30 Q122 30 116 46 Q112 56 97 54" stroke="#fffaf2" strokeWidth="7" fill="none" />
      <ellipse cx="72" cy="22" rx="28" ry="7" fill="#6b3f24" />
      <path d="M52 30 L56 60" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity=".9" />
      <path d="M62 40 Q72 46 82 40" stroke="#c8643b" strokeWidth="2" fill="none" />
    </svg>
  )
}

function Notebook() {
  return (
    <svg className="obj" width="250" height="110" viewBox="0 0 250 110">
      <path d="M14 70 L118 52 L236 70 L128 98 Z" fill="#00000026" transform="translate(3 6)" />
      <path d="M14 66 L118 48 L124 92 L24 104 Z" fill="#fbf6ec" />
      <path d="M118 48 L236 64 L228 102 L124 92 Z" fill="#f6efe2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${138 + i * 2} ${62 + i * 6} L${218 - i} ${72 + i * 5}`} stroke="#d8cbb6" strokeWidth="1.5" />
      ))}
      <path d="M40 70 L104 60 M44 80 L100 72" stroke="#cbbca5" strokeWidth="1.5" />
      <path d="M150 52 L232 40" stroke="#e2b25a" strokeWidth="5" strokeLinecap="round" />
      <path d="M228 40.5 L238 39" stroke="#3a2a1d" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

function Glasses() {
  return (
    <svg className="obj" width="120" height="40" viewBox="0 0 120 40">
      <ellipse cx="34" cy="22" rx="24" ry="12" fill="#ffffff22" stroke="#b9925a" strokeWidth="2.5" />
      <ellipse cx="86" cy="22" rx="24" ry="12" fill="#ffffff22" stroke="#b9925a" strokeWidth="2.5" />
      <path d="M58 20 Q60 16 62 20" stroke="#b9925a" strokeWidth="2.5" fill="none" />
    </svg>
  )
}

function CandleJar() {
  return (
    <div className="candle-jar"><span className="jar-glow" /><span className="jar-flame" /></div>
  )
}

export function TableTop() {
  return (
    <>
      <div className="table-legs"><i /><i /></div>
      <div className="table" />
      <div className="lamp orange" style={{ left: 330, top: 470 }}>
        <span className="lamp-glow" /><span className="lamp-dome" /><span className="lamp-stem" /><span className="lamp-base" />
      </div>
      <div className="lamp cream" style={{ left: 1110, top: 470 }}>
        <span className="lamp-glow" /><span className="lamp-dome" /><span className="lamp-stem" /><span className="lamp-base" />
      </div>
      <div className="on-table" style={{ left: 500, top: 410 }}><Poppies /></div>
      <div className="on-table" style={{ left: 1030, top: 690 }}><Cup /></div>
      <div className="on-table" style={{ left: 330, top: 700 }}><Notebook /></div>
      <div className="on-table" style={{ left: 960, top: 640 }}><Glasses /></div>
      <div className="on-table" style={{ left: 1000, top: 560 }}><CandleJar /></div>
    </>
  )
}

// Warm colour grade, lamp light, soft vignette and a little film grain.
export function Ambient({ dim = false }) {
  return (
    <>
      <div className="ambient" />
      <div className="grain" />
      <div className={dim ? 'focus-dim on' : 'focus-dim'} />
    </>
  )
}
