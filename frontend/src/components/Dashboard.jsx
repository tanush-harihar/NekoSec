import { useEffect, useState } from 'react'

// Subtle mascot — only shown on Dashboard / About per brief
function NekoMascot() {
  return (
    <svg width="72" height="56" viewBox="0 0 72 56" fill="none" aria-hidden="true">
      <ellipse cx="36" cy="42" rx="24" ry="10" fill="#181825"/>
      <circle cx="26" cy="30" r="10" fill="#313244" stroke="#45475a" strokeWidth="1"/>
      <path d="M19 24V18l5 5M33 24V18l-5 5" stroke="#cba6f7" strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M22 30h8" stroke="#a6adc8" strokeWidth="1" strokeLinecap="round"/>
      <path d="M23 28c.6.4 1.4.4 2 0M29 28c.6.4 1.4.4 2 0" stroke="#a6adc8" strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M14 26h1M14 29h1.5M14 32h1" stroke="#6c7086" strokeWidth=".8" strokeLinecap="round"/>
      <path d="M50 42 Q60 34 54 26" stroke="#313244" strokeWidth="4" strokeLinecap="round" fill="none"/>
    </svg>
  )
}

function Stat({ label, value, hint, accent }) {
  return (
    <div className="nk-card" style={{ display:'flex', flexDirection:'column', gap:6 }}>
      <div style={{ fontSize:11, letterSpacing:'.08em', textTransform:'uppercase', color:'var(--text-mute)' }}>{label}</div>
      <div style={{ fontSize:24, fontWeight:600, color: accent || 'var(--text)', fontFamily:"'JetBrains Mono',monospace" }}>{value}</div>
      {hint && <div style={{ fontSize:11, color:'var(--text-mute)' }}>{hint}</div>}
    </div>
  )
}

function Section({ title, action, children }) {
  return (
    <div className="nk-panel" style={{ padding:0, overflow:'hidden' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px', borderBottom:'1px solid var(--border-soft)' }}>
        <h3 style={{ margin:0, fontSize:13, fontWeight:600, color:'var(--text)', letterSpacing:'-0.01em' }}>{title}</h3>
        {action}
      </div>
      <div style={{ padding:'12px 8px' }}>{children}</div>
    </div>
  )
}

export default function Dashboard({ onOpenTool, favourites = [], tools = [] }) {
  const [status, setStatus] = useState({ ok:false, ms:null })
  useEffect(() => {
    let live = true
    const t0 = performance.now()
    fetch('http://127.0.0.1:8000/api/health', { method:'GET' }).then(r => r.ok)
      .then(ok => { if (live) setStatus({ ok, ms: Math.round(performance.now()-t0) }) })
      .catch(() => { if (live) setStatus({ ok:false, ms:null }) })
    return () => { live = false }
  }, [])

  const favTools = tools.filter(t => favourites.includes(t.id)).slice(0, 6)
  const toolCount = tools.length || 11
  const groupCount = new Set(tools.map(t => t.group)).size || 5

  return (
    <div className="fade-rise" style={{ display:'flex', flexDirection:'column', gap:20, maxWidth:1200 }}>
      {/* Hero */}
      <div className="nk-panel" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'22px 24px' }}>
        <div>
          <div style={{ fontSize:11, letterSpacing:'.14em', textTransform:'uppercase', color:'var(--ctp-mauve)', marginBottom:6 }}>Dashboard</div>
          <h2 style={{ margin:0, fontSize:22, fontWeight:600, letterSpacing:'-0.02em' }}>Welcome back, operator.</h2>
          <p style={{ margin:'6px 0 0', color:'var(--text-dim)', fontSize:13 }}>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", color:'var(--ctp-green)' }}>neko@nekosec</span>
            <span style={{ color:'var(--text-mute)' }}>:</span>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", color:'var(--ctp-blue)' }}>~</span>
            <span style={{ color:'var(--text-mute)' }}>$ </span>
            ready when you are.
          </p>
        </div>
        <NekoMascot />
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:12 }}>
        <Stat label="Tools" value={String(toolCount)} hint="loaded" accent="var(--ctp-mauve)"/>
        <Stat label="Categories" value={String(groupCount)} hint="network · web · crypto …"/>
        <Stat label="Favourites" value={String(favourites.length)} hint="starred tools" accent="var(--ctp-peach)"/>
        <Stat
          label="API"
          value={status.ok ? 'online' : status.ms === null ? '…' : 'offline'}
          hint={status.ms !== null ? `${status.ms} ms` : 'checking…'}
          accent={status.ok ? 'var(--ctp-green)' : 'var(--ctp-red)'}
        />
      </div>

      {/* Two-column */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(360px, 1fr))', gap:16 }}>
        <Section title="Favourite tools" action={<span style={{ fontSize:11, color:'var(--text-mute)' }}>★ starred</span>}>
          {favTools.length === 0 ? (
            <div style={{ padding:'20px 12px', color:'var(--text-mute)', fontSize:12.5, textAlign:'center' }}>
              Star a tool from the sidebar to pin it here.
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:8, padding:'4px' }}>
              {favTools.map(t => (
                <button key={t.id} className="nk-card" onClick={() => onOpenTool?.(t.id)}
                  style={{ cursor:'pointer', textAlign:'left', background:'var(--card)' }}>
                  <div style={{ fontSize:12.5, fontWeight:600 }}>{t.label}</div>
                  <div style={{ fontSize:11, color:'var(--text-mute)', marginTop:2 }}>{t.group}</div>
                </button>
              ))}
            </div>
          )}
        </Section>

        <Section title="Quick actions">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px, 1fr))', gap:8, padding:'4px' }}>
            {[
              { id:'port',  label:'Scan ports' },
              { id:'ssl',   label:'Check SSL' },
              { id:'dns',   label:'DNS lookup' },
              { id:'hash',  label:'Hash string' },
              { id:'password', label:'Test password' },
              { id:'report',   label:'New report' },
            ].map(a => (
              <button key={a.id} className="nk-btn-ghost" onClick={() => onOpenTool?.(a.id)}
                style={{ justifyContent:'flex-start', padding:'10px 12px' }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 6h6M6 3v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                {a.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Reports" action={<span className="nk-badge">generator</span>}>
          <div style={{ padding:'8px 12px', display:'flex', alignItems:'center', gap:14 }}>
            <div style={{
              width:40, height:40, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center',
              background:'var(--ctp-surface0)', border:'1px solid var(--border-soft)', flexShrink:0,
            }}>
              <svg width="18" height="18" viewBox="0 0 14 14" fill="none">
                <path d="M3 1h5l3 3v9H3z" stroke="var(--ctp-peach)" strokeWidth="1.2" strokeLinejoin="round"/>
                <path d="M8 1v3h3" stroke="var(--ctp-peach)" strokeWidth="1.2"/>
              </svg>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>Compile scan results into a report</div>
              <div style={{ fontSize:11.5, color:'var(--text-mute)', marginTop:2 }}>
                Export findings from your scans as a shareable document.
              </div>
            </div>
            <button className="nk-btn" onClick={() => onOpenTool?.('report')}>
              Open generator
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5h6M5 2l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </Section>
      </div>
    </div>
  )
}
