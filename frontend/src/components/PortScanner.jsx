import { useState } from 'react'
import { portScan } from '../api'

function PawLoader() {
  return <div className="paw-loader" style={{display:'flex',gap:4,alignItems:'center'}}><span>🐾</span><span>🐾</span><span>🐾</span></div>
}

function ErrorBox({ msg }) {
  return (
    <div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13,display:'flex',alignItems:'center',gap:10}}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#B84040" strokeWidth="1.3"/><path d="M8 5v3.5M8 11h.01" stroke="#B84040" strokeWidth="1.5" strokeLinecap="round"/></svg>
      {msg}
    </div>
  )
}

export default function PortScanner() {
  const [host, setHost] = useState('')
  const [startPort, setStartPort] = useState(1)
  const [endPort, setEndPort] = useState(1024)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try { setResult(await portScan(host, parseInt(startPort), parseInt(endPort))) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Scan TCP ports on a target host. Max 500 ports per scan.</p>

      <div className="nk-panel" style={{marginBottom:16}}>
        <div style={{marginBottom:14}}>
          <label className="nk-label">Target Host / IP</label>
          <input className="nk-input" placeholder="example.com or 192.168.1.1" value={host} onChange={e => setHost(e.target.value)} onKeyDown={e => e.key==='Enter'&&!loading&&host&&run()}/>
        </div>
        <div style={{display:'flex',gap:12,marginBottom:16}}>
          <div style={{flex:1}}>
            <label className="nk-label">Start Port</label>
            <input type="number" className="nk-input" value={startPort} onChange={e => setStartPort(e.target.value)} min={1} max={65535}/>
          </div>
          <div style={{flex:1}}>
            <label className="nk-label">End Port</label>
            <input type="number" className="nk-input" value={endPort} onChange={e => setEndPort(e.target.value)} min={1} max={65535}/>
          </div>
        </div>
        <button className="nk-btn" onClick={run} disabled={loading || !host}>
          {loading ? <PawLoader/> : <>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><polygon points="3,1 12,6.5 3,12" fill="white"/></svg>
            Run Scan
          </>}
        </button>
      </div>

      {error && <ErrorBox msg={error}/>}

      {result && (
        <div className="nk-panel">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <div>
              <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:13,color:'#1A1A1A',fontWeight:600}}>{result.host}</span>
              <span style={{color:'#8A847C',fontSize:12,margin:'0 6px'}}>→</span>
              <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:12,color:'#4A4540'}}>{result.ip}</span>
            </div>
            <span style={{fontSize:12,color:'#8A847C'}}>{result.scanned} ports scanned</span>
          </div>

          {result.open_ports.length === 0 ? (
            <div style={{textAlign:'center',padding:'32px 0',color:'#8A847C',fontSize:13}}>No open ports found.</div>
          ) : (
            <>
              <div style={{marginBottom:10}}>
                <span className="nk-badge nk-badge-success">{result.open_ports.length} open {result.open_ports.length === 1 ? 'port' : 'ports'}</span>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:8}}>
                {result.open_ports.map(p => (
                  <div key={p.port} style={{background:'rgba(74,140,92,0.06)',border:'1px solid rgba(74,140,92,0.2)',borderRadius:8,padding:'10px 14px'}}>
                    <span style={{fontFamily:'JetBrains Mono,monospace',fontWeight:700,fontSize:15,color:'#4A8C5C'}}>{p.port}</span>
                    <span style={{fontSize:11,color:'#8A847C',marginLeft:8}}>{p.service}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
