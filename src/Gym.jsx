// Gym version of the room for the Fitwhey page (Fitwhey sells whey protein and
// BAAMXERCORE home-gym equipment): a warm brick-and-rubber gym with a big wall
// mirror, a neon FITWHEY sign, bumper plates on wall pegs, a power rack and a
// dumbbell rack. On the table the gifts are whey tubs, a hex dumbbell and a
// kettlebell, all with bows, plus a shaker. Fitwhey red with the site's blue.
// Same 1600x900 stage and the same spots as Room.jsx, so the scene still fits.

const RED = '#D7141A'
const BLUE = '#0033CC'

function Neon() {
  return (
    <div className="gym-neon">
      <span className="n-red">FITWHEY</span>
      <span className="n-blue">GYM · SINCE DAY ONE</span>
    </div>
  )
}

// bumper plates hanging on wall pegs: [x, y, radius, rim colour]
const PLATES = [[300, 330, 46, RED], [404, 326, 40, BLUE]]
function WallPlates() {
  return (
    <svg className="gym-plates" width="460" height="520" viewBox="0 0 460 520">
      {PLATES.map(([x, y, r, rim], i) => (
        <g key={i}>
          <rect x={x - 5} y={y - r - 26} width="10" height="22" rx="3" fill="#8a8580" />
          <circle cx={x + 4} cy={y + 6} r={r} fill="#00000040" />
          <circle cx={x} cy={y} r={r} fill="#232020" />
          <circle cx={x} cy={y} r={r - 5} fill="none" stroke={rim} strokeWidth="6" />
          <circle cx={x} cy={y} r={r * 0.42} fill="#2e2a29" stroke="#3a3533" strokeWidth="3" />
          <circle cx={x} cy={y} r={r * 0.16} fill="#c9c6c2" />
          <path d={`M${x - r * 0.62} ${y - r * 0.5} A${r * 0.8} ${r * 0.8} 0 0 1 ${x + r * 0.1} ${y - r * 0.8}`} stroke="#ffffff22" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}

// A power rack on the right wall with a loaded barbell resting in it.
function PowerRack() {
  const plate = (x, r, c) => (
    <g>
      <rect x={x} y={250 - r} width="22" height={r * 2} rx="6" fill="#232020" />
      <rect x={x + 3} y={250 - r + 4} width="4" height={r * 2 - 8} rx="2" fill={c} />
    </g>
  )
  return (
    <svg className="gym-rack" width="320" height="600" viewBox="0 0 320 600">
      {[30, 270].map((x) => (
        <g key={x}>
          <rect x={x} y="0" width="22" height="590" fill="#2b2827" />
          <rect x={x + 3} y="0" width="5" height="590" fill="#4a4543" />
          {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={x + 11} cy={20 + i * 26} r="3" fill="#121010" />)}
        </g>
      ))}
      <rect x="20" y="0" width="282" height="20" fill="#2b2827" />
      <rect x="20" y="575" width="282" height="18" rx="4" fill="#1d1b1a" />
      {/* the bar and its plates */}
      <rect x="-30" y="244" width="380" height="12" rx="6" fill="#bfbcb8" />
      <rect x="-30" y="246" width="380" height="3" fill="#eeebe7" />
      {plate(-10, 66, RED)}{plate(12, 52, BLUE)}{plate(288, 66, RED)}{plate(266, 52, BLUE)}
      <rect x="24" y="256" width="34" height="10" fill="#4a4543" /><rect x="264" y="256" width="34" height="10" fill="#4a4543" />
    </svg>
  )
}

// Hex dumbbells on a two-tier rack against the back wall (right of the rack).
function DumbbellRack() {
  const bell = (x, y, s, c) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-2" y="-5" width="44" height="10" rx="4" fill="#bfbcb8" />
      <polygon points="-22,-14 -8,-22 6,-14 6,14 -8,22 -22,14" transform="translate(-6 0)" fill="#1f1d1c" />
      <polygon points="-22,-14 -8,-22 6,-14 6,14 -8,22 -22,14" transform="translate(60 0)" fill="#1f1d1c" />
      <rect x="-26" y="-3" width="8" height="6" fill={c} /><rect x="58" y="-3" width="8" height="6" fill={c} />
    </g>
  )
  return (
    <svg className="gym-dbrack" width="260" height="200" viewBox="0 0 260 200">
      <path d="M10 70 L250 50 M10 150 L250 130" stroke="#3a3533" strokeWidth="10" strokeLinecap="round" />
      <path d="M20 72 L20 190 M240 52 L240 190" stroke="#2b2827" strokeWidth="10" />
      {[40, 110, 180].map((x, i) => bell(x, 58 - i * 6, 0.8, i % 2 ? BLUE : RED))}
      {[40, 110, 180].map((x, i) => bell(x, 138 - i * 6, 0.9, i % 2 ? RED : BLUE))}
    </svg>
  )
}

// red, white and blue balloons (same spots as the room's)
const BALLOONS = [
  [60, 120, RED], [140, 78, '#ffffff'], [214, 128, BLUE],
  [1400, 96, BLUE], [1480, 62, RED], [1552, 120, '#ffffff'],
]
function GymBalloons() {
  return (
    <svg className="balloons" width="1600" height="420" viewBox="0 0 1600 420">
      {BALLOONS.map(([x, y], i) => (
        <path key={`s${i}`} d={`M${x} ${y + 58} Q${x + (i % 2 ? 14 : -14)} ${y + 140} ${i < 3 ? 140 : 1480} 300`} stroke="#ffffff88" strokeWidth="1.5" fill="none" />
      ))}
      {BALLOONS.map(([x, y, c], i) => (
        <g key={i} className="balloon" style={{ animationDelay: `${(i % 4) * 0.8}s` }}>
          <ellipse cx={x} cy={y} rx="46" ry="54" fill={c} />
          <ellipse cx={x - 15} cy={y - 20} rx="11" ry="16" fill="#ffffff" opacity={c === '#ffffff' ? 0.9 : 0.4} transform={`rotate(-20 ${x - 15} ${y - 20})`} />
          <path d={`M${x - 6} ${y + 56} L${x + 6} ${y + 56} L${x} ${y + 48} Z`} fill={c} />
        </g>
      ))}
    </svg>
  )
}

// Warm industrial pendant lamps instead of globe lights.
function Pendants() {
  return (
    <svg className="globe-lights" width="1600" height="160" viewBox="0 0 1600 160">
      {[120, 420, 1180, 1480].map((x, i) => (
        <g key={x} className="bulb" style={{ animationDelay: `${i * 0.9}s` }}>
          <path d={`M${x} 0 L${x} 60`} stroke="#1d1b1a" strokeWidth="3" />
          <path d={`M${x - 40} 100 L${x - 14} 58 L${x + 14} 58 L${x + 40} 100 Z`} fill="#26231f" />
          <ellipse cx={x} cy="104" rx="60" ry="22" fill="#ffd58a" opacity=".25" />
          <ellipse cx={x} cy="100" rx="22" ry="7" fill="#fff1c9" />
        </g>
      ))}
    </svg>
  )
}

export function GymBack({ Banner }) {
  return (
    <>
      <div className="gym-wall" />
      <div className="gym-stripe" />
      <div className="gym-floor" />
      <div className="gym-mat" />
      <div className="gym-mirror"><i /><i /><b /></div>
      <Neon />
      <WallPlates />
      <PowerRack />
      <DumbbellRack />
      <Pendants />
      <GymBalloons />
      {Banner && <Banner />}
    </>
  )
}

// ---------- on the table ----------
const bow = (cx, cy, c, s = 1) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <path d="M0 0 C-40 -32 -44 4 0 0 C44 4 40 -32 0 0 Z" fill={c} stroke="#00000018" />
    <path d="M0 0 L-14 26 M0 0 L14 26" stroke={c} strokeWidth="8" strokeLinecap="round" />
    <circle r="7" fill={c} />
  </g>
)

// A whey protein tub with a ribbon bow.
function WheyTub({ body, label, lid, ribbon, w = 110, h = 140 }) {
  const W = w + 40, H = h + 50
  const L = 20, R = 20 + w, top = 40
  return (
    <svg className="obj" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <ellipse cx={W / 2 + 4} cy={top + h + 2} rx={w / 2 + 12} ry="10" fill="#00000030" />
      <path d={`M${L} ${top} L${R} ${top} L${R - 4} ${top + h} Q${W / 2} ${top + h + 10} ${L + 4} ${top + h} Z`} fill={body} />
      <path d={`M${L + 2} ${top + h * 0.3} L${R - 2} ${top + h * 0.3} L${R - 3} ${top + h * 0.78} L${L + 3} ${top + h * 0.78} Z`} fill={label} />
      <text x={W / 2} y={top + h * 0.5} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={w * 0.2} fill="#ffffff">MY WHEY</text>
      <text x={W / 2} y={top + h * 0.66} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize={w * 0.095} fill="#ffffffcc" letterSpacing="1">WHEY PROTEIN</text>
      <path d={`M${L + 10} ${top + 8} L${L + 14} ${top + h - 8}`} stroke="#ffffff30" strokeWidth="7" strokeLinecap="round" />
      <rect x={L - 4} y={top - 14} width={w + 8} height="20" rx="6" fill={lid} />
      <ellipse cx={W / 2} cy={top - 14} rx={w / 2 + 4} ry="9" fill={lid} />
      <ellipse cx={W / 2} cy={top - 15} rx={w / 2 - 6} ry="6" fill="#ffffff22" />
      <rect x={L - 4} y={top - 8} width={w + 8} height="10" fill={ribbon} />
      {bow(W / 2, top - 18, ribbon)}
    </svg>
  )
}

// A hex dumbbell lying on the table with a bow on its handle.
function Dumbbell({ rim = RED, ribbon = BLUE }) {
  const hex = (x) => <polygon points={`${x - 26},0 ${x - 13},-24 ${x + 13},-24 ${x + 26},0 ${x + 13},24 ${x - 13},24`} fill="#1f1d1c" />
  return (
    <svg className="obj" width="230" height="110" viewBox="-10 -50 230 110">
      <ellipse cx="108" cy="34" rx="104" ry="12" fill="#00000030" />
      <rect x="40" y="-6" width="130" height="14" rx="6" fill="#c9c6c2" />
      <rect x="40" y="-4" width="130" height="4" fill="#f1eee9" />
      {hex(34)}{hex(176)}
      <rect x="8" y="-4" width="10" height="10" fill={rim} /><rect x="192" y="-4" width="10" height="10" fill={rim} />
      <path d="M22 -16 L32 -22" stroke="#ffffff30" strokeWidth="5" strokeLinecap="round" />
      <path d="M164 -16 L174 -22" stroke="#ffffff30" strokeWidth="5" strokeLinecap="round" />
      {bow(105, -6, ribbon, 0.9)}
    </svg>
  )
}

function Kettlebell({ c = BLUE, ribbon = RED }) {
  return (
    <svg className="obj" width="150" height="180" viewBox="0 0 150 180">
      <ellipse cx="78" cy="168" rx="56" ry="10" fill="#00000030" />
      <path d="M40 80 Q36 20 75 20 Q114 20 110 80" stroke={c} strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d="M75 60 C25 60 18 110 30 140 Q36 162 75 164 Q114 162 120 140 C132 110 125 60 75 60 Z" fill={c} />
      <path d="M42 96 Q46 76 62 70" stroke="#ffffff40" strokeWidth="8" fill="none" strokeLinecap="round" />
      <text x="75" y="130" textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize="24" fill="#ffffff">12 KG</text>
      {bow(75, 22, ribbon, 0.8)}
    </svg>
  )
}

function Shaker() {
  return (
    <svg className="obj" width="90" height="150" viewBox="0 0 90 150">
      <ellipse cx="48" cy="140" rx="34" ry="8" fill="#00000030" />
      <path d="M18 40 L72 40 L66 138 Q45 146 24 138 Z" fill={RED} />
      <path d="M22 70 L68 70" stroke="#ffffff55" strokeWidth="2" />
      <path d="M22 96 L67 96" stroke="#ffffff55" strokeWidth="2" />
      <text x="45" y="124" textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize="11" fill="#ffffff">FITWHEY</text>
      <rect x="14" y="22" width="62" height="22" rx="5" fill="#1f1d1c" />
      <path d="M34 22 L38 8 L52 8 L56 22 Z" fill="#1f1d1c" />
      <path d="M26 48 L28 128" stroke="#ffffff44" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function GymTableItems() {
  return (
    <>
      <div className="on-table" style={{ left: 290, top: 520 }}><WheyTub body="#1f1d1c" label={RED} lid={RED} ribbon={BLUE} w={120} h={140} /></div>
      <div className="on-table" style={{ left: 200, top: 700 }}><Dumbbell rim={RED} ribbon={RED} /></div>
      <div className="on-table" style={{ left: 470, top: 470 }}><Kettlebell /></div>
      <div className="on-table" style={{ left: 1150, top: 520 }}><WheyTub body={BLUE} label="#ffffff22" lid="#1f1d1c" ribbon={RED} w={112} h={130} /></div>
      <div className="on-table" style={{ left: 1210, top: 668 }}><WheyTub body={RED} label="#1f1d1c" lid="#ffffff" ribbon="#e9b949" w={96} h={110} /></div>
      <div className="on-table" style={{ left: 1010, top: 640 }}><Shaker /></div>
    </>
  )
}
