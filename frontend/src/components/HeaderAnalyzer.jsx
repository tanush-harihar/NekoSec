import { useState } from 'react'
import { analyzeHeaders } from '../api'

function PawLoader(){return<div className="paw-loader"style={{display:'flex',gap:4}}><span>🐾</span><span>🐾</span><span>🐾</span></div>}
function ErrorBox({msg}){return<div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13}}>{msg}</div>}

const GRADE_STYLE = {
  A:{color:'#4A8C5C',bg:'rgba(74,140,92,0.1)'},
  B:{color:'#E89B3C',bg:'rgba(232,155,60,0.1)'},
  C:{color:'#C9882A',bg:'rgba(201,136,42,0.1)'},
  F:{color:'#B84040',bg:'rgba(184,64,64,0.1)'},
}

export default function HeaderAnalyzer() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try { setResult(await analyzeHeaders(url)) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Analyze HTTP security headers on a target URL.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <label className="nk-label">URL</label>
        <input className="nk-input" placeholder="https://example.com" value={url} onChange={e=>setUrl(e.target.value)} style={{marginBottom:14}} onKeyDown={e=>e.key==='Enter'&&!loading&&url&&run()}/>
        <button className="nk-btn" onClick={run} disabled={loading||!url}>
          {loading?<PawLoader/>:'Analyze Headers'}
        </button>
      </div>
      {error&&<ErrorBox msg={error}/>}
      {result&&(
        <div className="nk-panel">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:18}}>
            <div>
              <div style={{fontWeight:600,fontSize:14,color:'#1A1A1A',marginBottom:4}}>Security Score</div>
              <div style={{fontSize:12,color:'#8A847C'}}>{result.score} of {result.max_score} headers present</div>
            </div>
            <div style={{
              width:56,height:56,borderRadius:'50%',
              background: GRADE_STYLE[result.grade]?.bg,
              display:'flex',alignItems:'center',justifyContent:'center',
              fontSize:24,fontWeight:800,
              color: GRADE_STYLE[result.grade]?.color,
            }}>{result.grade}</div>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            {result.headers.map((h,i)=>(
              <div key={i} style={{
                display:'flex',alignItems:'center',justifyContent:'space-between',
                background: h.present?'rgba(74,140,92,0.04)':'rgba(184,64,64,0.04)',
                border: `1px solid ${h.present?'rgba(74,140,92,0.15)':'rgba(184,64,64,0.15)'}`,
                borderRadius:8,padding:'10px 14px',gap:12,
              }}>
                <div style={{display:'flex',alignItems:'center',gap:10,minWidth:0}}>
                  <span style={{fontSize:14}}>{h.present?'✓':'✗'}</span>
                  <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:12,color:'#1A1A1A',fontWeight:h.present?500:400}}>{h.header}</span>
                </div>
                <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:11,color:'#8A847C',flexShrink:0,maxWidth:240,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{h.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
