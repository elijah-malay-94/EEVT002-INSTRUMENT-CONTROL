import { useEffect, useRef } from 'react'

const LOG_COLORS = {
  tx:   '#4ab0ff',
  rx:   '#00ff88',
  info: '#3a5570',
  warn: '#ffc400',
  err:  '#ff4444',
}

export default function LogPanel({ logs, onClear }) {
  const bodyRef = useRef(null)

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [logs])

  return (
    <div className="log-panel" style={{
      background:    '#0b1120',
      borderLeft:    '1px solid #1a3050',
      display:       'flex',
      flexDirection: 'column',
      height:        '100%',
    }}>
      <div style={{
        padding:        '9px 12px',
        borderBottom:   '1px solid #1a3050',
        display:        'flex',
        justifyContent: 'space-between',
        alignItems:     'center',
        flexShrink:     0
      }}>
        <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: '#3a5570', textTransform: 'uppercase' }}>
          📋 TX / RX LOG
        </div>
        <button
          onClick={onClear}
          style={{ fontSize: 10, color: '#3a5570', background: 'none', border: 'none', fontFamily: 'Rajdhani, sans-serif', fontWeight: 600 }}
          onMouseEnter={e => e.target.style.color = '#ff4444'}
          onMouseLeave={e => e.target.style.color = '#3a5570'}
        >
          CLEAR
        </button>
      </div>

      <div ref={bodyRef} style={{
        flex:          1,
        overflowY:     'auto',
        padding:       8,
        fontFamily:    'JetBrains Mono, monospace',
        fontSize:      10,
        display:       'flex',
        flexDirection: 'column',
        gap:           2
      }}>
        {logs.map((entry, i) => (
          <div key={i} style={{
            display:       'flex',
            gap:           7,
            paddingBottom: 3,
            borderBottom:  '1px solid rgba(26,48,80,0.35)'
          }}>
            <span style={{ color: '#2a4060', flexShrink: 0, fontSize: 9 }}>
              {entry.ts}
            </span>
            <span style={{ color: LOG_COLORS[entry.type] || '#3a5570', lineHeight: 1.4, wordBreak: 'break-all' }}>
              {entry.msg}
            </span>
          </div>
        ))}
      </div>

      <div style={{
        padding:    '9px 11px',
        borderTop:  '1px solid #1a3050',
        flexShrink: 0,
        background: 'rgba(0,200,255,0.03)'
      }}>
        <div style={{ fontSize: 8, color: '#3a5570', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1.9 }}>
          <div style={{ color: '#1e3a50', marginBottom: 2 }}>{'// C# equivalent:'}</div>
          <div><span style={{ color: '#4ab0ff' }}>session</span>.RawIO.<span style={{ color: '#a855f7' }}>Write</span>(<span style={{ color: '#00ff88' }}>"MEAS:VOLT:DC?\n"</span>);</div>
          <div><span style={{ color: '#ffc400' }}>string</span> r = <span style={{ color: '#4ab0ff' }}>session</span>.RawIO.<span style={{ color: '#a855f7' }}>ReadString</span>();</div>
          <div><span style={{ color: '#ffc400' }}>double</span> v = <span style={{ color: '#ffc400' }}>double</span>.<span style={{ color: '#a855f7' }}>Parse</span>(r);</div>
        </div>
      </div>
    </div>
  )
}