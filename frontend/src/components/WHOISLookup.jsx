import { useState } from 'react'
import { whoisLookup } from '../api'

function PawLoader(){return<div className="paw-loader"style={{display:'flex',gap:4}}><span>🐾</span><span>🐾</span><span>🐾</span></div>}
function ErrorBox({msg}){return<div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13}}>{msg}</div>}

function Row({ label, value }) {
  return (
    <div className="nk-result-row">
      <span style={{fontSize:11,fontWeight:600,letterSpacing:'0.06em',textTransform:'uppercase',color:'#8A847C',minWidth:130,flexShrink:0}}>{label}</span>
      <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:12,color:'#1A1A1A',wordBreak:'break-all'}}>{value}</span>
    </div>
  )
}

export function WHOISLookup() {
  const [domain, setDomain] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try { setResult(await whoisLookup(domain)) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Retrieve domain registration information.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <label className="nk-label">Domain</label>
        <input className="nk-input" placeholder="example.com" value={domain} onChange={e=>setDomain(e.target.value)} style={{marginBottom:14}} onKeyDown={e=>e.key==='Enter'&&!loading&&domain&&run()}/>
        <button className="nk-btn" onClick={run} disabled={loading||!domain}>
          {loading?<PawLoader/>:'Look Up'}
        </button>
      </div>
      {error&&<ErrorBox msg={error}/>}
      {result&&(
        <div className="nk-panel">
          <div style={{fontWeight:600,fontSize:14,color:'#1A1A1A',marginBottom:14}}>{result.domain||domain}</div>
          {Object.entries(result).filter(([k])=>k!=='domain').map(([key,val])=>(
            <Row key={key} label={key.replace(/_/g,' ')} value={Array.isArray(val)?val.join(', '):val}/>
          ))}
        </div>
      )}
    </div>
  )
}
export default WHOISLookup
