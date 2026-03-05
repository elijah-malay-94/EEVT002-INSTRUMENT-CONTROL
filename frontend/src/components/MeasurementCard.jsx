import { useState, useEffect, useRef } from 'react'

export default function MeasurementCard({ label, value, unit, color1, color2, maxVal, decimals }) {
  const [flash, setFlash] = useState(false)
  const prevVal = useRef(value)

  useEffect(() => {
    if (value !== prevVal.current) {
      prevVal.current = value
      setFlash(true)
      setTimeout(() => setFlash(false), 250)
    }
  }, [value])

  const pct = Math.min(100, Math.max(3, (Math.abs(value) / maxVal) * 100))

  return (
    <div style={{
      background:  flash ? '#0d2035' : '#0f1828',
      border:      `1px solid ${flash ? color1 : '#1a3050'}`,
      padding:     '13px 14px',
      position:    'relative',
      overflow:    'hidden',
      transition:  'background 0.2s, border-color 0.2s',
    }}>
      <div style={{
        position:   'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${color1}, transparent)`
      }} />

      <div style={{
        fontSize: 9, fontWeight: 700, letterSpacing: 2,
        color: '#3a5570', textTransform: 'uppercase', marginBottom: 6
      }}>
        {label}
      </div>

      <div style={{
        fontFamily:   'JetBrains Mono, monospace',
        fontSize:     22,
        color:        flash ? '#ffffff' : color2,
        textShadow:   flash ? `0 0 20px ${color2}` : `0 0 10px ${color2}88`,
        transition:   'color 0.2s',
        letterSpacing: 1
      }}>
        {typeof value === 'number' ? value.toFixed(decimals) : value}
      </div>

      <div style={{ fontSize: 9, color: '#3a5570', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>
        {unit}
      </div>

      <div style={{ fontSize: 8, color: '#1e3a50', fontFamily: 'JetBrains Mono, monospace', marginTop: 3 }}>
        {value >= 0 ? '+' : ''}{value.toFixed(8)}E+00
      </div>

      <div style={{ height: 3, background: '#0a1828', marginTop: 9, borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height:       '100%',
          width:        `${pct}%`,
          background:   `linear-gradient(90deg, ${color1}, ${color2})`,
          borderRadius: 2,
          transition:   'width 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
        }} />
      </div>

      <div style={{
        position: 'absolute', top: 10, right: 10,
        fontSize: 11, color: color2, opacity: 0.6
      }}>
        {value > (maxVal * 0.5) ? '▲' : '▼'}
      </div>
    </div>
  )
}