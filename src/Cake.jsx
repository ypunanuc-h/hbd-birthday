// Cake seen from the birthday person's seat. Layers stack upward and are
// tinted with the person's favorite color; the candle carries their nickname.
const LAYER_H = 62

const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, white)`

export default function Cake({ layers, color, name, lit, onBlow, disabled }) {
  const widths = Array.from({ length: layers }, (_, i) => 420 - i * 44)
  return (
    <button className="cake" onClick={onBlow} disabled={disabled} aria-label="เป่าเทียน">
      <div className="candle-wrap">
        <div className="candle-flag" style={{ borderColor: color }}>{name}</div>
        <div className={lit ? 'flame' : 'flame out'} />
        {!lit && <div className="smoke" />}
        <div className="candle" style={{ background: `repeating-linear-gradient(135deg, ${color} 0 10px, #ffffff 10px 16px)` }} />
      </div>
      <div className="layers">
        {widths
          .map((w, i) => (
            <div
              key={i}
              className="layer"
              style={{
                width: w,
                height: LAYER_H,
                // alternate: soft tint of the favorite color, then cream
                background: i % 2 === 0 ? tint(color, 45) : '#fff7ec',
                animationDelay: `${i * 120}ms`,
              }}
            >
              <div className="drip" style={{ background: i % 2 === 0 ? '#ffffffd9' : tint(color, 70) }} />
              <div className="dots">
                {Array.from({ length: Math.round(w / 52) }).map((_, d) => (
                  <span key={d} style={{ background: i % 2 === 0 ? '#ffffff' : color }} />
                ))}
              </div>
            </div>
          ))
          .reverse()}
      </div>
      <div className="plate" />
    </button>
  )
}
