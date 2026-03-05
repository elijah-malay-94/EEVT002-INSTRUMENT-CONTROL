import { useState, useEffect, useRef, useCallback } from 'react'
import MeasurementCard from './components/MeasurementCard.jsx'
import Oscilloscope    from './components/Oscilloscope.jsx'
import LogPanel        from './components/LogPanel.jsx'
import { connectInstrument, getMeasurements, sendCommand } from './api.js'

const CARDS = [
  { key: 'dcVoltage',   label: 'DC Voltage',   unit: 'Volts DC',       color1: '#00c8ff', color2: '#00ff88', maxVal: 10,   decimals: 4 },
  { key: 'acVoltage',   label: 'AC Voltage',   unit: 'Volts AC RMS',   color1: '#ffc400', color2: '#ff6b35', maxVal: 250,  decimals: 2 },
  { key: 'dcCurrent',   label: 'DC Current',   unit: 'Amperes DC',     color1: '#a855f7', color2: '#00c8ff', maxVal: 2,    decimals: 4 },
  { key: 'resistance',  label: 'Resistance',   unit: 'Ohms (Ω)',       color1: '#00ff88', color2: '#00c8ff', maxVal: 2000, decimals: 1 },
  { key: 'frequency',   label: 'Frequency',    unit: 'Hz',             color1: '#a855f7', color2: '#ff6b35', maxVal: 100,  decimals: 3 },
  { key: 'temperature', label: 'Temperature',  unit: '°C (RTD Probe)', color1: '#ffc400', color2: '#ff4444', maxVal: 50,   decimals: 2 },
]

const QUICK_CMDS = ['*IDN?','*RST','*CLS','MEAS:VOLT:DC?','MEAS:VOLT:AC?','MEAS:CURR:DC?','MEAS:RES?','MEAS:FREQ?','MEAS:TEMP?','SYST:ERR?']

const delay = ms => new Promise(r => setTimeout(r, ms))

export default function App() {
  const [readings,  setReadings]  = useState({ dcVoltage:5.0024, acVoltage:119.97, dcCurrent:0.4998, resistance:1000.4, frequency:60.002, temperature:23.51 })
  const [logs,      setLogs]      = useState([])
  const [live,      setLive]      = useState(false)
  const [speed,     setSpeed]     = useState(800)
  const [connected, setConnected] = useState(false)
  const [cmdInput,  setCmdInput]  = useState('')
  const [clock,     setClock]     = useState('')
  const [demoOn,    setDemoOn]    = useState(false)
  const liveRef = useRef(false)

  useEffect(() => {
    const t = setInterval(() => setClock(new Date().toTimeString().slice(0, 8)), 1000)
    setClock(new Date().toTimeString().slice(0, 8))
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const ts = new Date().toTimeString().slice(0, 8)
    setLogs([
      { type: 'info', msg: '[INFO] EEVT002 Instrument Control System', ts },
      { type: 'info', msg: '[INFO] C# backend: http://localhost:5000',  ts },
      { type: 'info', msg: '[INFO] Click CONNECT to start',             ts },
    ])
  }, [])

  const addLog = useCallback((type, msg) => {
    const ts = new Date().toTimeString().slice(0, 8)
    setLogs(prev => [...prev.slice(-200), { type, msg, ts }])
  }, [])

  const handleConnect = async () => {
    addLog('info', '[INFO] Connecting to instrument...')
    try {
      const data = await connectInstrument()
      setConnected(true)
      addLog('info', `[INFO] Connected — ${data.protocol}`)
      addLog('tx',   'TX >>> *IDN?')
      addLog('rx',   `RX <<< ${data.identity}`)
    } catch (err) {
      addLog('err', `[ERROR] Cannot connect: ${err.message}`)
    }
  }

  useEffect(() => {
    liveRef.current = live
    if (!live) return
    const interval = setInterval(async () => {
      if (!liveRef.current) return
      try {
        const data = await getMeasurements()
        setReadings(data)
        addLog('rx', `RX <<< all channels @ ${data.timestamp}`)
      } catch (err) {
        addLog('err', `[ERROR] ${err.message}`)
      }
    }, speed)
    return () => clearInterval(interval)
  }, [live, speed, addLog])

  const handleSend = async () => {
    const cmd = cmdInput.trim()
    if (!cmd) return
    addLog('tx', `TX >>> ${cmd.toUpperCase()}`)
    try {
      const data = await sendCommand(cmd)
      if (data.isQuery) addLog('rx', `RX <<< ${data.response}`)
      else addLog('info', `[INFO] ${data.response}`)
    } catch (err) {
      addLog('err', `[ERROR] ${err.message}`)
    }
  }

  const runDemo = async () => {
    if (demoOn) return
    setDemoOn(true)
    setLive(false)
    liveRef.current = false
    setLogs([])
    await delay(200)
    const tx   = c => addLog('tx',   `TX >>> ${c}`)
    const rx   = r => addLog('rx',   `RX <<< ${r}`)
    const info = m => addLog('info', `[INFO] ${m}`)
    const step = (n, t) => addLog('warn', `── STEP ${n}: ${t}`)
    info('AUTO DEMO')
    await delay(500)
    step(1, 'Identify (*IDN?)')
    tx('*IDN?'); await delay(200)
    try { const d = await sendCommand('*IDN?'); rx(d.response) } catch { rx('Keysight Technologies,34461A') }
    await delay(800)
    step(2, 'Reset (*RST)')
    tx('*RST'); await delay(200)
    try { await sendCommand('*RST') } catch {}
    info('Reset complete')
    await delay(700)
    step(3, 'Take 5 readings')
    for (let i = 1; i <= 5; i++) {
      tx('MEAS:VOLT:DC?'); await delay(200)
      try {
        const d = await sendCommand('MEAS:VOLT:DC?')
        rx(d.response)
        setReadings(p => ({ ...p, dcVoltage: parseFloat(d.response) || p.dcVoltage }))
      } catch {}
      await delay(900)
    }
    info('✓ DEMO COMPLETE!')
    setDemoOn(false)
    await delay(1200)
    setLive(true)
    liveRef.current = true
  }

  return (
    <div style={{ background:'#060a12', color:'#cde0f0', fontFamily:"'Rajdhani',sans-serif", height:'100vh', display:'flex', flexDirection:'column', overflow:'hidden', position:'relative', zIndex:1 }}>

      <header className="app-header" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 20px', background:'linear-gradient(90deg,#060a12,#0d1a2e,#060a12)', borderBottom:'1px solid #1a3050', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:26, height:26, background:'#00c8ff', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', boxShadow:'0 0 14px #00c8ff', flexShrink:0 }} />
          <div>
            <div className="hdr-title" style={{ fontSize:15, fontWeight:700, letterSpacing:3, color:'#00c8ff' }}>EEVT002 · INSTRUMENT CONTROL</div>
            <div className="hdr-sub" style={{ fontSize:9, color:'#3a5570', letterSpacing:2 }}>Keysight 34461A · SCPI · VXI-11 / USBTMC · C# ASP.NET Core</div>
          </div>
        </div>
        <div className="hdr-right" style={{ display:'flex', gap:18, alignItems:'center' }}>
          {[
            ['#00ff88', live ? 'LIVE' : 'STANDBY'],
            [connected ? '#00ff88' : '#3a5570', connected ? 'CONNECTED' : 'DISCONNECTED'],
            ['#ffc400', 'VXI-11']
          ].map(([c, l]) => (
            <div key={l} style={{ display:'flex', alignItems:'center', gap:5, fontFamily:'monospace', fontSize:10 }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:c, boxShadow:`0 0 6px ${c}` }} />
              {l}
            </div>
          ))}
          <div style={{ fontFamily:'monospace', fontSize:13, color:'#00c8ff', letterSpacing:1 }}>{clock}</div>
        </div>
      </header>

      <div className="app-layout" style={{ display:'grid', gridTemplateColumns:'200px 1fr 220px', flex:1, minHeight:0 }}>

        <div className="sidebar" style={{ background:'#0b1120', borderRight:'1px solid #1a3050', padding:12, display:'flex', flexDirection:'column', gap:12, overflowY:'auto' }}>
          <div className="sec-title">Connection</div>
          <div style={{ fontSize:10, color:'#3a5570', fontFamily:'monospace', lineHeight:1.9 }}>
            <div>Protocol: <span style={{ color:'#00c8ff' }}>VXI-11</span></div>
            <div>Backend: <span style={{ color:'#00c8ff' }}>localhost:5000</span></div>
            <div>Status: <span style={{ color: connected ? '#00ff88' : '#ff4444' }}>{connected ? '● Connected' : '○ Disconnected'}</span></div>
          </div>
          <SBtn color="#00c8ff" onClick={handleConnect}>⚡ CONNECT</SBtn>

          <div className="sec-title">Live Measurement</div>
          <SBtn color="#00ff88" active={live} onClick={() => { setLive(true); liveRef.current=true; addLog('info','[INFO] Live started') }}>▶ START LIVE</SBtn>
          <SBtn color="#ff4444" onClick={() => { setLive(false); liveRef.current=false; addLog('info','[INFO] Stopped') }}>■ STOP</SBtn>
          <SBtn color="#ffc400" active={demoOn} onClick={runDemo}>{demoOn ? '⏳ RUNNING...' : '▶ RUN DEMO'}</SBtn>

          <div style={{ fontSize:10, color:'#3a5570' }}>Speed: <span style={{ color:'#00c8ff' }}>{speed}ms</span></div>
          <input type="range" min="300" max="3000" step="100" value={speed}
            onChange={e => setSpeed(parseInt(e.target.value))}
            style={{ width:'100%', accentColor:'#00c8ff', background:'none', border:'none' }} />

          <div className="sec-title">Instruments</div>
          {[['🔬','34461A DMM','192.168.1.100',true],['📡','DSO-X Scope','192.168.1.101',false],['⚡','E36103B PSU','USB::0x2A8D',false]].map(([icon,name,addr,on]) => (
            <div key={name} style={{ background:'#060a12', border:`1px solid ${on?'#00c8ff':'#1a3050'}`, padding:'7px 9px', display:'flex', alignItems:'center', gap:7 }}>
              <span style={{ fontSize:14 }}>{icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:11, fontWeight:700, color:'#00c8ff' }}>{name}</div>
                <div style={{ fontSize:9, color:'#3a5570', fontFamily:'monospace' }}>{addr}</div>
              </div>
              <div style={{ width:6, height:6, borderRadius:'50%', background:on?'#00ff88':'#3a5570' }} />
            </div>
          ))}
        </div>

        <div style={{ padding:12, display:'flex', flexDirection:'column', gap:10, overflowY:'auto' }}>
          <div className="meas-grid" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
            {CARDS.map(card => (
              <MeasurementCard
                key={card.key}
                label={card.label}
                value={readings[card.key] || 0}
                unit={card.unit}
                color1={card.color1}
                color2={card.color2}
                maxVal={card.maxVal}
                decimals={card.decimals}
              />
            ))}
          </div>
          <Oscilloscope />
          <div style={{ background:'#0f1828', border:'1px solid #1a3050', padding:12 }}>
            <div style={{ fontSize:9, fontWeight:700, letterSpacing:2, color:'#3a5570', textTransform:'uppercase', paddingBottom:7, borderBottom:'1px solid #1a3050', marginBottom:10 }}>
              SCPI COMMAND TERMINAL
            </div>
            <div style={{ display:'flex', gap:8, marginBottom:8 }}>
              <input value={cmdInput} onChange={e => setCmdInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="e.g.  MEAS:VOLT:DC?   or   *RST"
                style={{ flex:1, padding:'8px 12px', fontSize:12, color:'#00ff88', border:'1px solid #1a3050', background:'#020810' }} />
              <button onClick={handleSend} style={{ padding:'8px 18px', background:'linear-gradient(135deg,#003d5c,#0077aa)', border:'1px solid #00c8ff', color:'#fff', fontSize:12, fontWeight:700, letterSpacing:1, textTransform:'uppercase', cursor:'pointer' }}>
                SEND ▶
              </button>
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
              {QUICK_CMDS.map(c => (
                <button key={c} onClick={() => setCmdInput(c)}
                  style={{ padding:'2px 8px', fontSize:9, fontFamily:'JetBrains Mono, monospace', background:'#020810', border:'1px solid #1a3050', color:'#3a5570', cursor:'pointer' }}
                  onMouseEnter={e => { e.target.style.borderColor='#00c8ff'; e.target.style.color='#00c8ff' }}
                  onMouseLeave={e => { e.target.style.borderColor='#1a3050'; e.target.style.color='#3a5570' }}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <LogPanel logs={logs} onClear={() => setLogs([])} />
      </div>
    </div>
  )
}

function SBtn({ color, onClick, active, children }) {
  return (
    <button onClick={onClick} style={{
      width:'100%', padding:'7px 0', cursor:'pointer',
      border:`1px solid ${color}`,
      background: active ? `${color}25` : '#060a12',
      color: '#fff',
      fontFamily:"'Rajdhani',sans-serif", fontSize:12, fontWeight:700,
      letterSpacing:1.5, textTransform:'uppercase', marginBottom:5,
      boxShadow: active ? `0 0 12px ${color}44` : 'none',
      transition:'all 0.2s'
    }}>
      {children}
    </button>
  )
}