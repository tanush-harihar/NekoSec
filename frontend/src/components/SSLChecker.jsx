import { useState } from 'react'
import { sslCheck } from '../api'

function PawLoader(){return<div className="paw-loader"style={{display:'flex',gap:4}}><span>🐾</span><span>🐾</span><span>🐾</span></div>}
function ErrorBox({msg}){return<div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13}}>{msg}</div>}
function Row({label,value}){return<div className="nk-result-row"><span style={{fontSize:11,fontWeight:600,letterSpacing:'0.06em',textTransform:'uppercase',color:'#8A847C',minWidth:120,flexShrink:0}}>{label}</span><span style={{fontFamily:'JetBrains Mono,monospace',fontSize:12,color:'#1A1A1A',wordBreak:'break-all'}}>{value}</span></div>}

export default function SSLChecker() {
  const [hostname, setHostname] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try { setResult(await sslCheck(hostname)) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  const statusStyle = result
    ? result.expired    ? {color:'#B84040',badge:'danger',label:`Expired`}
    : result.expiring_soon ? {color:'#C9882A',badge:'warning',label:`Expires in ${result.days_until_expiry} days`}
    : {color:'#4A8C5C',badge:'success',label:`Valid · ${result.days_until_expiry} days remaining`}
    : null

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Inspect a server's SSL/TLS certificate details.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <label className="nk-label">Hostname</label>
        <input className="nk-input" placeholder="example.com" value={hostname} onChange={e=>setHostname(e.target.value)} style={{marginBottom:14}} onKeyDown={e=>e.key==='Enter'&&!loading&&hostname&&run()}/>
        <button className="nk-btn" onClick={run} disabled={loading||!hostname}>
          {loading?<PawLoader/>:'Check Certificate'}
        </button>
      </div>
      {error&&<ErrorBox msg={error}/>}
      {result&&result.valid===false&&<ErrorBox msg={`Certificate invalid: ${result.error}`}/>}
      {result&&result.valid!==false&&(
        <div className="nk-panel">
          <div style={{marginBottom:16}}>
            <span className={`nk-badge nk-badge-${statusStyle.badge}`}>{statusStyle.label}</span>
          </div>
          {[
            ['Subject',result.subject?.commonName||result.subject?.CN||'N/A'],
            ['Issuer',result.issuer?.organizationName||result.issuer?.O||'N/A'],
            ['Valid From',result.not_before],
            ['Valid Until',result.not_after],
            ['TLS Version',result.tls_version],
            ['Cipher',result.cipher],
            ['SANs',result.san?.join(', ')||'N/A'],
          ].map(([k,v])=><Row key={k} label={k} value={v}/>)}
        </div>
      )}
    </div>
  )
}
