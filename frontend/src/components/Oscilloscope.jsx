import { useEffect, useRef, useState } from 'react'

const WAVE_TYPES = ['SINE', 'SQUARE', 'TRI', 'NOISE']

export default function Oscilloscope() {
  const canvasRef = useRef(null)
  const phaseRef  = useRef(0)
  const animRef   = useRef(null)
  const waveRef   = useRef('SINE')
  const [wave, setWave] = useState('SINE')

  const changeWave = (w) => {
    setWave(w)
    waveRef.current = w
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const wfn = (x, W, freq, phase) => {
      const t = (x / W) * Math.PI * 2 * freq + phase
      const type = waveRef.current
      if (type === 'SINE')   return Math.sin(t)
      if (type === 'SQUARE') return Math.sign(Math.sin(t))
      if (type === 'TRI')    return (2 / Math.PI) * Math.asin(Math.max(-1, Math.min(1, Math.sin(t))))
      if (type === 'NOISE')  return Math.sin(t) + (Math.random() - 0.5) * 0.35
      return 0
    }

    const draw = () => {
      const W = canvas.offsetWidth || 500
      const H = 140
      canvas.width  = W
      canvas.height = H

      ctx.fillStyle = '#020810'
      ctx.fillRect(0, 0, W, H)

      ctx.strokeStyle = 'rgba(0,200,255,0.07)'
      ctx.lineWidth   = 1
      for (let x = 0; x <= W; x += W / 10) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
      for (let y = 0; y <= H; y += H / 4)  { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

      ctx.strokeStyle = 'rgba(0,200,255,0.2)'
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke()

      ctx.beginPath()
      ctx.strokeStyle = '#00c8ff'
      ctx.lineWidth   = 1.5
      for (let x = 0; x <= W; x++) {
        const y = H / 2 - wfn(x, W, 3, phaseRef.current) * H * 0.37
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()

      ctx.beginPath()
      ctx.strokeStyle = '#ffc400'
      ctx.lineWidth   = 1.5
      for (let x = 0; x <= W; x++) {
        const y = H / 2 - wfn(x, W, 2, phaseRef.current + 1.1) * H * 0.27
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()

      phaseRef.current += 0.036
      animRef.current = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animRef.current)
  }, [])

  return (
    <div style={{ background: '#0f1828', border: '1px solid #1a3050', padding: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, color: '#00c8ff', textTransform: 'uppercase' }}>
          🔭 Waveform — CH1 <span style={{ color: '#00c8ff' }}>■</span> CH2 <span style={{ color: '#ffc400' }}>■</span>
        </div>
        <div className="scope-btns" style={{ display: 'flex', gap: 5 }}>
          {WAVE_TYPES.map(w => (
            <button key={w} onClick={() => changeWave(w)} style={{
              padding: '2px 9px', fontSize: 9, letterSpacing: 1,
              textTransform: 'uppercase', cursor: 'pointer',
              background:  wave === w ? 'rgba(0,200,255,0.15)' : '#060a12',
              border:      `1px solid ${wave === w ? '#00c8ff' : '#1a3050'}`,
              color:       wave === w ? '#00c8ff' : '#3a5570',
              fontFamily:  'Rajdhani, sans-serif', fontWeight: 600
            }}>
              {w}
            </button>
          ))}
        </div>
      </div>

      <canvas ref={canvasRef} style={{ width: '100%', height: 140, background: '#020810', border: '1px solid #0a1a2e', display: 'block' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#3a5570', fontFamily: 'JetBrains Mono, monospace', marginTop: 3 }}>
        {['0ms', '10ms', '20ms', '30ms', '40ms', '50ms'].map(t => <span key={t}>{t}</span>)}
      </div>
    </div>
  )
}