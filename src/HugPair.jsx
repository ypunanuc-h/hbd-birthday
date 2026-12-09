import { useId } from 'react'

// Two figures embracing, seen from the side (three-quarter view):
// the friend on the left in front, BDG on the right wearing the party hat.
// The friend's arms wrap over BDG's back; BDG's hand rests on the friend's back.
export default function HugPair({ hat = '#c8643b', size = 420 }) {
  const id = useId().replace(/:/g, '')
  const g = (n) => `url(#${n}-${id})`

  const limb = (d, w, k) => (
    <g key={k}>
      <path d={d} stroke="#5a32141a" strokeWidth={w + 6} strokeLinecap="round" fill="none" transform="translate(3 5)" />
      <path d={d} stroke={g('limb')} strokeWidth={w} strokeLinecap="round" fill="none" />
    </g>
  )
  const hand = (cx, cy, rot) => (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      <ellipse cx={cx + 2} cy={cy + 4} rx="22" ry="16" fill="#5a32141f" />
      <ellipse cx={cx} cy={cy} rx="22" ry="16" fill={g('limb')} />
      {[-9, -2, 5, 12].map((dx) => (
        <path key={dx} d={`M${cx + dx} ${cy - 10} L${cx + dx + 3} ${cy + 10}`} stroke="#c9b8a4" strokeWidth="1.4" opacity=".7" />
      ))}
    </g>
  )

  return (
    <svg width={size} height={size * 1.38} viewBox="0 0 420 580" className="hug-svg" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`head-${id}`} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f1e9df" />
          <stop offset="100%" stopColor="#c7b7a5" />
        </radialGradient>
        <linearGradient id={`body-${id}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#cdbfae" />
          <stop offset="35%" stopColor="#fbf6ef" />
          <stop offset="60%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c8b8a6" />
        </linearGradient>
        <linearGradient id={`limb-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d6c8b7" />
        </linearGradient>
      </defs>

      <ellipse cx="210" cy="568" rx="150" ry="12" fill="#3d22101f" />

      {/* BDG (behind, right) */}
      {limb('M248 380 L252 548', 40, 'bl1')}
      {limb('M296 380 L300 544', 40, 'bl2')}
      <path d="M198 228 Q200 196 232 190 L304 190 Q334 198 330 232 L322 392 Q270 410 214 392 Z" fill={g('body')} />
      <g className="hug-head-bdg">
        <circle cx="262" cy="128" r="62" fill="#5a32141a" transform="translate(4 6)" />
        <circle cx="262" cy="128" r="62" fill={g('head')} />
        <ellipse cx="244" cy="102" rx="15" ry="9" fill="#ffffff" opacity=".9" transform="rotate(-25 244 102)" />
        <g transform="rotate(14 262 70)">
          <path d="M232 76 L266 4 L298 76 Z" fill={hat} />
          <path d="M240 58 L290 58" stroke="#ffffff" strokeWidth="5" opacity=".8" />
          <circle cx="266" cy="2" r="9" fill="#ffffff" />
        </g>
      </g>

      {/* friend (front, left) */}
      {limb('M140 392 L134 556', 40, 'fl1')}
      {limb('M190 392 L192 552', 40, 'fl2')}
      <path d="M92 244 Q92 212 122 206 L196 206 Q226 214 222 246 L214 404 Q160 420 104 404 Z" fill={g('body')} />
      {/* BDG's arm around the friend's waist, hand on the friend's back */}
      {limb('M226 300 Q170 330 116 310', 30, 'ba')}
      {hand(112, 306, -20)}
      <g className="hug-head-friend">
        <circle cx="172" cy="150" r="62" fill="#5a32141a" transform="translate(4 6)" />
        <circle cx="172" cy="150" r="62" fill={g('head')} />
        <ellipse cx="152" cy="124" rx="15" ry="9" fill="#ffffff" opacity=".9" transform="rotate(-25 152 124)" />
      </g>
      {/* the friend's arms wrapping over BDG's shoulder and back */}
      {limb('M206 226 Q262 196 318 250', 30, 'fa1')}
      {hand(318, 256, 60)}
      {limb('M214 300 Q268 316 312 318', 30, 'fa2')}
      {hand(316, 316, 10)}
    </svg>
  )
}

// Small "hug" badge: two round figures hugging inside a soft pink bubble.
// Drawn in SVG so it looks the same on every device (no emoji needed).
export function HugIcon({ size = 54 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" className="hug-icon" aria-hidden="true">
      <circle cx="30" cy="30" r="28" fill="#ffe1e8" stroke="#ffffff" strokeWidth="3" />
      <circle cx="30" cy="31" r="28" fill="none" stroke="#f3a6b9" strokeWidth="1.5" opacity=".6" />
      {/* left figure */}
      <circle cx="22" cy="22" r="8" fill="#ffffff" stroke="#e98aa2" strokeWidth="1.5" />
      <path d="M12 47 Q12 32 22 31 Q28 31 31 36 L31 47 Z" fill="#ffffff" stroke="#e98aa2" strokeWidth="1.5" />
      {/* right figure */}
      <circle cx="38" cy="22" r="8" fill="#fff6f8" stroke="#e98aa2" strokeWidth="1.5" />
      <path d="M48 47 Q48 32 38 31 Q32 31 29 36 L29 47 Z" fill="#fff6f8" stroke="#e98aa2" strokeWidth="1.5" />
      {/* arms wrapping round each other */}
      <path d="M17 37 Q30 44 42 36" stroke="#e98aa2" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M43 37 Q30 42 18 36" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M30 13 C27 9 22 12 25 16 L30 20 L35 16 C38 12 33 9 30 13 Z" fill="#f06b8b" />
    </svg>
  )
}
