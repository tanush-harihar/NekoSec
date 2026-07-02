import { useState } from 'react'
import { subdomainEnum } from '../api'

function PawLoader(){return<div className="paw-loader"style={{display:'flex',gap:4}}><span>🐾</span><span>🐾</span><span>🐾</span></div>}
function ErrorBox({msg}){return<div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13}}>{msg}</div>}

export default function SubdomainEnum() {
  const [domain, setDomain] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try { setResult(await subdomainEnum(domain)) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Brute-force common subdomains using a built-in wordlist.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <label className="nk-label">Base Domain</label>
        <input className="nk-input" placeholder="example.com" value={domain} onChange={e=>setDomain(e.target.value)} style={{marginBottom:14}} onKeyDown={e=>e.key==='Enter'&&!loading&&domain&&run()}/>
        <button className="nk-btn" onClick={run} disabled={loading||!domain}>
          {loading?<PawLoader/>:'Enumerate Subdomains'}
        </button>
      </div>
      {error&&<ErrorBox msg={error}/>}
      {result&&(
        <div className="nk-panel">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
            <span style={{fontWeight:600,fontSize:14,color:'#1A1A1A'}}>{result.domain}</span>
            <span className={`nk-badge ${result.total>0?'nk-badge-success':'nk-badge-warning'}`}>{result.total} found</span>
          </div>
          {result.found.length===0?(
            <p style={{color:'#8A847C',fontSize:13,textAlign:'center',padding:'24px 0'}}>No subdomains discovered.</p>
          ):(
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {result.found.map((f,i)=>(
                <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#FDFCFA',border:'1px solid #E4DFD3',borderRadius:8,padding:'10px 14px'}}>
                  <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:12,color:'#E89B3C',fontWeight:500}}>{f.subdomain}</span>
                  <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:11,color:'#8A847C'}}>{f.ip}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
