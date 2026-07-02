import { useState, useEffect } from 'react'
import { generateHash } from '../api'

export default function HashGenerator() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [copied, setCopied] = useState('')

  useEffect(() => {
    if (!text) { setResult(null); return }
    const t = setTimeout(() => generateHash(text,'all').then(d=>setResult(d.hashes)).catch(()=>{}), 250)
    return () => clearTimeout(t)
  }, [text])

  const copy = (algo, value) => {
    navigator.clipboard.writeText(value)
    setCopied(algo)
    setTimeout(() => setCopied(''), 1500)
  }

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Generate MD5, SHA-1, SHA-256, and SHA-512 hashes — updates as you type.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <label className="nk-label">Input</label>
        <textarea
          className="nk-input"
          placeholder="Type something to hash…"
          value={text}
          onChange={e=>setText(e.target.value)}
          style={{minHeight:96}}
        />
      </div>

      {result&&(
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {Object.entries(result).map(([algo,hash])=>(
            <div key={algo} className="nk-panel" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16,padding:'14px 18px'}}>
              <div style={{minWidth:0,flex:1}}>
                <div style={{fontSize:11,fontWeight:700,letterSpacing:'0.08em',textTransform:'uppercase',color:'#8A847C',marginBottom:4}}>{algo}</div>
                <div style={{fontFamily:'JetBrains Mono,monospace',fontSize:11.5,color:'#1A1A1A',wordBreak:'break-all'}}>{hash}</div>
              </div>
              <button
                onClick={()=>copy(algo,hash)}
                style={{
                  flexShrink:0,background:copied===algo?'rgba(74,140,92,0.1)':'rgba(232,155,60,0.08)',
                  border:`1px solid ${copied===algo?'rgba(74,140,92,0.3)':'rgba(232,155,60,0.3)'}`,
                  borderRadius:7,padding:'6px 12px',cursor:'pointer',
                  fontSize:12,fontWeight:600,
                  color:copied===algo?'#4A8C5C':'#E89B3C',
                  transition:'all 0.15s',
                }}
              >
                {copied===algo?'Copied ✓':'Copy'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
