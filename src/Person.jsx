// A flat, friendly person drawn in SVG (upper body). No image assets needed.
const SKIN = ['#f6d5b8', '#e8b98f', '#c98e64', '#f1c9a5']
const HAIR = ['#3b2f2f', '#5a3e2b', '#1f1b1b', '#8a5a3b', '#2e2a3a']

export default function Person({ shirt = '#9ad1d4', seed = 0, arms = 'down', size = 260 }) {
  const skin = SKIN[seed % SKIN.length]
  const hair = HAIR[(seed * 3) % HAIR.length]
  const longHair = seed % 2 === 1
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 200 250" className="person-svg">
      {/* arms */}
      {arms === 'up' ? (
        <>
          <path d="M52 150 Q20 110 30 70" stroke={shirt} strokeWidth="22" strokeLinecap="round" fill="none" />
          <path d="M148 150 Q180 110 170 70" stroke={shirt} strokeWidth="22" strokeLinecap="round" fill="none" />
          <circle cx="30" cy="66" r="12" fill={skin} />
          <circle cx="170" cy="66" r="12" fill={skin} />
        </>
      ) : arms === 'open' ? (
        <>
          <path d="M50 150 Q5 160 0 200" stroke={shirt} strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M150 150 Q195 160 200 200" stroke={shirt} strokeWidth="24" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <path d="M50 150 Q38 190 44 235" stroke={shirt} strokeWidth="22" strokeLinecap="round" fill="none" />
          <path d="M150 150 Q162 190 156 235" stroke={shirt} strokeWidth="22" strokeLinecap="round" fill="none" />
        </>
      )}
      {/* body */}
      <path d="M45 250 Q45 140 100 135 Q155 140 155 250 Z" fill={shirt} />
      <path d="M85 136 L100 160 L115 136" fill="#ffffff" opacity="0.7" />
      {/* neck + head */}
      <rect x="90" y="110" width="20" height="30" rx="8" fill={skin} />
      {longHair && <path d="M58 70 Q56 140 74 135 L126 135 Q144 140 142 70 Z" fill={hair} />}
      <circle cx="100" cy="78" r="42" fill={skin} />
      <path d="M58 76 Q60 30 100 32 Q140 30 142 76 Q128 52 100 54 Q72 52 58 76 Z" fill={hair} />
      {/* face */}
      <circle cx="85" cy="82" r="4" fill="#2d2d2d" />
      <circle cx="115" cy="82" r="4" fill="#2d2d2d" />
      <path d="M86 98 Q100 110 114 98" stroke="#2d2d2d" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="76" cy="96" r="6" fill="#ff9aa2" opacity="0.5" />
      <circle cx="124" cy="96" r="6" fill="#ff9aa2" opacity="0.5" />
    </svg>
  )
}
