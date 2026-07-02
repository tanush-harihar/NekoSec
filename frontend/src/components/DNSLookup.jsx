import { useState } from 'react'
import { dnsLookup } from '../api'

function PawLoader(){return<div className="paw-loader"style={{display:'flex',gap:4}}><span>🐾</span><span>🐾</span><span>🐾</span></div>}
function ErrorBox({msg}){return<div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13}}>{msg}</div>}

const TYPES = ['A','AAAA','MX','TXT','NS','CNAME','SOA']

export default function DNSLookup() {
  const [domain, setDomain] = useState('')
  const [type, setType] = useState('A')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try { setResult(await dnsLookup(domain, type)) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Query DNS records for a domain.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <div style={{display:'flex',gap:12,marginBottom:14}}>
          <div style={{flex:1}}>
            <label className="nk-label">Domain</label>
            <input className="nk-input" placeholder="example.com" value={domain} onChange={e=>setDomain(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!loading&&domain&&run()}/>
          </div>
          <div style={{width:120}}>
            <label className="nk-label">Record Type</label>
            <select className="nk-input" value={type} onChange={e=>setType(e.target.value)}>
              {TYPES.map(t=><option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <button className="nk-btn" onClick={run} disabled={loading||!domain}>
          {loading?<PawLoader/>:'Query DNS'}
        </button>
      </div>
      {error&&<ErrorBox msg={error}/>}
      {result&&(
        <div className="nk-panel">
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14}}>
            <span style={{fontWeight:600,fontSize:14,color:'#1A1A1A'}}>{result.domain}</span>
            <span style={{background:'rgba(232,155,60,0.12)',color:'#E89B3C',fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:20}}>{result.record_type}</span>
          </div>
          {result.records.length===0?(
            <p style={{color:'#8A847C',fontSize:13}}>No records found.</p>
          ):(
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {result.records.map((r,i)=>(
                <div key={i} style={{background:'#FDFCFA',border:'1px solid #E4DFD3',borderRadius:8,padding:'10px 14px',fontFamily:'JetBrains Mono,monospace',fontSize:12,color:'#1A1A1A',wordBreak:'break-all'}}>
                  {r}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
