import { useId } from 'react'

// Glossy white, faceless figure (clay-render look), drawn in SVG with soft
// gradients so it stays crisp at any size and needs no image files.
// arms: 'down' | 'up' (cheering) | 'open' (ready to hug) | 'hug' (wrapping round someone)
//       | 'embrace' (seen from behind, hugging) | 'none' (arms drawn elsewhere)
// hat: optional party-hat color (BDG wears one in their favorite color)

function Limb({ d, w, fill }) {
  return (
    <>
      <path d={d} stroke="#00000014" strokeWidth={w + 4} strokeLinecap="round" fill="none" transform="translate(2 4)" />
      <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" fill="none" />
    </>
  )
}

export default function Person({ seed = 0, arms = 'down', size = 260, hat = null }) {
  const id = useId().replace(/:/g, '')
  const body = `url(#body-${id})`
  const limb = `url(#limb-${id})`
  const tilt = ((seed % 5) - 2) * 2 // small head tilt so the crowd looks less cloned

  const armPaths = {
    down: ['M62 128 Q46 170 50 214', 'M138 128 Q154 170 150 214'],
    up: ['M62 126 Q34 96 40 52', 'M138 126 Q166 96 160 52'],
    open: ['M62 128 Q20 140 8 186', 'M138 128 Q180 140 192 186'],
    hug: ['M62 128 Q22 118 18 84', 'M138 128 Q178 118 182 84'],
    // seen from behind, hugging someone a little to the right: one arm over their shoulder
    embrace: ['M62 128 Q30 114 60 94', 'M138 128 Q182 104 174 44'],
    none: [],
  }[arms]

  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 200 280" className="person-svg" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`head-${id}`} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f1e9df" />
          <stop offset="100%" stopColor="#c7b7a5" />
        </radialGradient>
        <linearGradient id={`body-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#cdbfae" />
          <stop offset="30%" stopColor="#fbf6ef" />
          <stop offset="55%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c8b8a6" />
        </linearGradient>
        <linearGradient id={`limb-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d6c8b7" />
        </linearGradient>
      </defs>

      {/* soft floor shadow */}
      <ellipse cx="100" cy="274" rx="56" ry="6" fill="#00000018" />

      {/* legs */}
      <Limb d="M84 190 L82 262" w={30} fill={limb} />
      <Limb d="M116 190 L118 262" w={30} fill={limb} />

      {/* arms behind torso when hanging down */}
      {arms === 'down' && armPaths.map((d, i) => <Limb key={i} d={d} w={24} fill={limb} />)}

      {/* torso */}
      <path d="M58 132 Q56 112 78 106 L122 106 Q144 112 142 132 L136 200 Q100 214 64 200 Z" fill="#00000012" transform="translate(3 5)" />
      <path d="M58 132 Q56 112 78 106 L122 106 Q144 112 142 132 L136 200 Q100 214 64 200 Z" fill={body} />
      <path d="M80 116 Q92 112 100 113" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.9" fill="none" />

      {arms !== 'down' && armPaths.map((d, i) => <Limb key={i} d={d} w={24} fill={limb} />)}

      {/* head */}
      <g transform={`rotate(${tilt} 100 64)`}>
        <circle cx="102" cy="66" r="40" fill="#00000014" />
        <circle cx="100" cy="62" r="40" fill={`url(#head-${id})`} />
        <ellipse cx="86" cy="46" rx="11" ry="7" fill="#ffffff" opacity="0.95" transform="rotate(-25 86 46)" />
        {hat && (
          <g>
            <path d="M78 30 L100 -18 L122 30 Z" fill={hat} />
            <path d="M84 18 L116 18" stroke="#ffffff" strokeWidth="4" opacity="0.8" />
            <circle cx="100" cy="-20" r="7" fill="#ffffff" />
          </g>
        )}
      </g>
    </svg>
  )
}
