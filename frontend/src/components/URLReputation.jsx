import { useState } from 'react'
import { urlReputation } from '../api'

function PawLoader(){return<div className="paw-loader"style={{display:'flex',gap:4}}><span>🐾</span><span>🐾</span><span>🐾</span></div>}
function ErrorBox({msg}){return<div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13}}>{msg}</div>}

const RISK = {
  Low:    {badge:'success',color:'#4A8C5C',bg:'rgba(74,140,92,0.07)',border:'rgba(74,140,92,0.2)'},
  Medium: {badge:'warning',color:'#C9882A',bg:'rgba(201,136,42,0.07)',border:'rgba(201,136,42,0.2)'},
  High:   {badge:'danger', color:'#B84040',bg:'rgba(184,64,64,0.07)', border:'rgba(184,64,64,0.2)'},
}

export default function URLReputation() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try { setResult(await urlReputation(url)) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  const r = result ? RISK[result.risk_level] : null

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Heuristic URL risk check. Add VirusTotal/URLScan API keys to the backend for full reputation data.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <label className="nk-label">URL</label>
        <input className="nk-input" placeholder="https://example.com/path" value={url} onChange={e=>setUrl(e.target.value)} style={{marginBottom:14}} onKeyDown={e=>e.key==='Enter'&&!loading&&url&&run()}/>
        <button className="nk-btn" onClick={run} disabled={loading||!url}>
          {loading?<PawLoader/>:'Check Reputation'}
        </button>
      </div>
      {error&&<ErrorBox msg={error}/>}
      {result&&(
        <div style={{background:r.bg,border:`1px solid ${r.border}`,borderRadius:11,padding:'18px 20px'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
            <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:12,color:'#1A1A1A',wordBreak:'break-all',flex:1,marginRight:12}}>{result.url}</span>
            <span className={`nk-badge nk-badge-${r.badge}`} style={{flexShrink:0}}>{result.risk_level} risk</span>
          </div>
          <div style={{fontSize:12,color:'#4A4540',marginBottom:result.suspicious_patterns.length?10:0}}>
            HTTPS: <span style={{fontWeight:600,color:result.is_https?'#4A8C5C':'#B84040'}}>{result.is_https?'Yes':'No'}</span>
          </div>
          {result.suspicious_patterns.length>0&&(
            <div style={{display:'flex',flexDirection:'column',gap:4,marginBottom:10}}>
              {result.suspicious_patterns.map((f,i)=>(
                <div key={i} style={{fontSize:12,color:'#C9882A',display:'flex',alignItems:'center',gap:6}}>
                  <span>⚠</span> {f}
                </div>
              ))}
            </div>
          )}
          <div style={{fontSize:11,color:'#8A847C',fontStyle:'italic'}}>{result.note}</div>
        </div>
      )}
    </div>
  )
}
