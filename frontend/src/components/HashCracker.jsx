import { useState } from 'react'
import { crackHash } from '../api'

function PawLoader(){return<div className="paw-loader"style={{display:'flex',gap:4}}><span>🐾</span><span>🐾</span><span>🐾</span></div>}
function ErrorBox({msg}){return<div style={{background:'rgba(184,64,64,0.08)',border:'1px solid rgba(184,64,64,0.3)',borderRadius:11,padding:'14px 18px',color:'#B84040',fontSize:13}}>{msg}</div>}

const ALGOS = ['md5','sha1','sha256','sha512']
const DEFAULT_WORDLIST = ['password','123456','admin','letmein','qwerty','welcome','monkey','dragon','football','iloveyou']

export default function HashCracker() {
  const [hash, setHash] = useState('')
  const [algorithm, setAlgorithm] = useState('md5')
  const [wordlistText, setWordlistText] = useState(DEFAULT_WORDLIST.join('\n'))
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setWordlistText(ev.target.result)
    reader.readAsText(file)
  }

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    const wordlist = wordlistText.split('\n').map(w=>w.trim()).filter(Boolean)
    try { setResult(await crackHash(hash, algorithm, wordlist)) }
    catch (e) { setError(e.response?.data?.detail || e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Dictionary attack — attempt to find the plaintext behind a hash.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <div style={{display:'flex',gap:12,marginBottom:14}}>
          <div style={{flex:1}}>
            <label className="nk-label">Hash Value</label>
            <input className="nk-input" placeholder="5f4dcc3b5aa765d61d8327deb882cf99" value={hash} onChange={e=>setHash(e.target.value)}/>
          </div>
          <div style={{width:120}}>
            <label className="nk-label">Algorithm</label>
            <select className="nk-input" value={algorithm} onChange={e=>setAlgorithm(e.target.value)}>
              {ALGOS.map(a=><option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>
        <div style={{marginBottom:14}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:6}}>
            <label className="nk-label" style={{marginBottom:0}}>Wordlist (one word per line)</label>
            <label style={{
              display:'inline-flex',alignItems:'center',gap:6,
              background:'transparent',border:'1.5px solid #E89B3C',borderRadius:7,
              padding:'5px 12px',cursor:'pointer',fontSize:12,fontWeight:600,color:'#E89B3C',
            }}>
              ↑ Upload .txt
              <input type="file" accept=".txt" style={{display:'none'}} onChange={handleFile}/>
            </label>
          </div>
          <textarea className="nk-input" value={wordlistText} onChange={e=>setWordlistText(e.target.value)} style={{minHeight:120}}/>
        </div>
        <button className="nk-btn" onClick={run} disabled={loading||!hash}>
          {loading?<PawLoader/>:'Attempt Crack'}
        </button>
      </div>
      {error&&<ErrorBox msg={error}/>}
      {result&&(
        <div style={{
          background: result.found?'rgba(74,140,92,0.08)':'rgba(184,64,64,0.08)',
          border: `1px solid ${result.found?'rgba(74,140,92,0.3)':'rgba(184,64,64,0.3)'}`,
          borderRadius:11,padding:'18px 20px',
        }}>
          {result.found?(
            <div>
              <div style={{fontSize:12,fontWeight:600,color:'#4A8C5C',marginBottom:6}}>Match found</div>
              <div style={{fontFamily:'JetBrains Mono,monospace',fontSize:15,fontWeight:700,color:'#1A1A1A'}}>{result.plaintext}</div>
            </div>
          ):(
            <p style={{color:'#B84040',fontSize:13}}>No match found after trying {result.tried} words.</p>
          )}
        </div>
      )}
    </div>
  )
}
