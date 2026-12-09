import { GymBack, GymTableItems } from './Gym.jsx'

// Warm, cozy party room seen from BDG's seat: sunny wooden window, sheer
// floral curtain, pinned postcards, warm globe lights, pastel balloons and a
// HAPPY BIRTHDAY banner, and a round honey-wood table with gifts, flowers,
// coffee and confetti. CSS/SVG only.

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


const BALLOONS = [
  // [x, y, color] — two clusters, left and right
  [70, 150, '#f6b8c8'], [150, 90, '#c9b6e8'], [230, 160, '#fbd78b'], [120, 230, '#a9d8e8'], [200, 260, '#f6c1a4'],
  [1370, 170, '#a9d8e8'], [1450, 100, '#f6b8c8'], [1530, 170, '#fbd78b'], [1410, 250, '#c9b6e8'], [1500, 270, '#f6b8c8'],
]

function Balloons() {
  return (
    <svg className="balloons" width="1600" height="420" viewBox="0 0 1600 420">
      {BALLOONS.map(([x, y], i) => (
        <path key={`s${i}`} d={`M${x} ${y + 58} Q${x + (i % 2 ? 14 : -14)} ${y + 140} ${i < 5 ? 160 : 1450} 420`}
          stroke="#ffffffaa" strokeWidth="1.5" fill="none" />
      ))}
      {BALLOONS.map(([x, y, c], i) => (
        <g key={i} className="balloon" style={{ animationDelay: `${(i % 4) * 0.8}s` }}>
          <ellipse cx={x} cy={y} rx="46" ry="54" fill={c} />
          <ellipse cx={x - 15} cy={y - 20} rx="11" ry="16" fill="#ffffff" opacity=".55" transform={`rotate(-20 ${x - 15} ${y - 20})`} />
          <path d={`M${x - 6} ${y + 56} L${x + 6} ${y + 56} L${x} ${y + 48} Z`} fill={c} />
        </g>
      ))}
    </svg>
  )
}

// deep enough to read on the cream pennants
const BANNER_COLORS = ['#d24a72', '#d46a1f', '#b58300', '#2f8a4c', '#2479ad', '#7650c0']

function Banner() {
  const words = ['HAPPY', 'BIRTHDAY']
  let k = 0
  return (
    <div className="banner">
      {words.map((w) => (
        <span key={w} className="banner-word">
          {w.split('').map((ch, i) => (
            <b key={i} style={{ color: BANNER_COLORS[k++ % BANNER_COLORS.length], transform: `rotate(${((k * 7) % 9) - 4}deg)` }}>{ch}</b>
          ))}
        </span>
      ))}
    </div>
  )
}

// theme 'gym': the Fitwhey gym version (Gym.jsx)
export function RoomBack({ theme }) {
  if (theme === 'gym') return <GymBack Banner={Banner} />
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
      <Balloons />
      <Banner />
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

function Gift({ box, ribbon, w = 120, h = 96 }) {
  return (
    <svg className="obj" width={w + 20} height={h + 46} viewBox={`0 0 ${w + 20} ${h + 46}`}>
      <ellipse cx={(w + 20) / 2 + 4} cy={h + 38} rx={w / 2 + 10} ry="9" fill="#00000022" />
      <rect x="10" y="34" width={w} height={h} rx="6" fill={box} />
      <rect x="10" y="34" width={w} height={h} rx="6" fill="url(#giftShade)" />
      <rect x="4" y="24" width={w + 12} height="22" rx="5" fill={box} />
      <rect x="4" y="24" width={w + 12} height="22" rx="5" fill="#ffffff33" />
      <rect x={w / 2} y="24" width="20" height={h + 10} fill={ribbon} />
      <path d={`M${w / 2 + 10} 26 C${w / 2 - 30} -6 ${w / 2 - 34} 30 ${w / 2 + 10} 26 C${w / 2 + 54} 30 ${w / 2 + 50} -6 ${w / 2 + 10} 26 Z`}
        fill={ribbon} stroke="#00000014" />
      <circle cx={w / 2 + 10} cy="26" r="7" fill={ribbon} />
      <defs>
        <linearGradient id="giftShade" x1="0" x2="1"><stop offset="0" stopColor="#ffffff22" /><stop offset="1" stopColor="#00000018" /></linearGradient>
      </defs>
    </svg>
  )
}

function TentCard() {
  return (
    <div className="tent-card"><span>Happy</span><span>Birthday</span><i>♡</i></div>
  )
}

function CandleJar() {
  return (
    <div className="candle-jar"><span className="jar-glow" /><span className="jar-flame" /></div>
  )
}

export function TableTop({ theme }) {
  if (theme === 'gym') {
    return (
      <>
        <div className="table-legs"><i /><i /></div>
        <div className="table" />
        <div className="table-confetti" />
        <GymTableItems />
        <div className="on-table" style={{ left: 1080, top: 560 }}><CandleJar /></div>
        <div className="on-table" style={{ left: 420, top: 740 }}><TentCard /></div>
      </>
    )
  }
  return (
    <>
      <div className="table-legs"><i /><i /></div>
      <div className="table" />
      <div className="table-confetti" />
      <div className="on-table" style={{ left: 300, top: 560 }}><Gift box="#f7c6d3" ribbon="#e86f93" w={130} h={100} /></div>
      <div className="on-table" style={{ left: 250, top: 660 }}><Gift box="#bfe0f0" ribbon="#f4a5bd" w={110} h={84} /></div>
      <div className="on-table" style={{ left: 480, top: 420 }}><Poppies /></div>
      <div className="on-table" style={{ left: 1150, top: 560 }}><Gift box="#fbe2a0" ribbon="#f28fa8" w={120} h={90} /></div>
      <div className="on-table" style={{ left: 1210, top: 670 }}><Gift box="#f7c6d3" ribbon="#8fc7e0" w={100} h={78} /></div>
      <div className="on-table" style={{ left: 1000, top: 700 }}><Cup /></div>
      <div className="on-table" style={{ left: 1040, top: 590 }}><CandleJar /></div>
      <div className="on-table" style={{ left: 420, top: 740 }}><TentCard /></div>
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
