import { useState, useEffect } from 'react'
import { checkPassword } from '../api'

const LABELS = {
  length_8:'8+ characters',length_12:'12+ characters',length_16:'16+ characters',
  uppercase:'Uppercase letter',lowercase:'Lowercase letter',digits:'Contains digit',
  special:'Special character',no_spaces:'No spaces',no_common:'Not a common password',
}

const STRENGTH = {
  'Very Weak':{color:'#B84040',pct:20},
  'Weak':{color:'#C9882A',pct:40},
  'Moderate':{color:'#E89B3C',pct:60},
  'Strong':{color:'#4A8C5C',pct:80},
  'Very Strong':{color:'#2E6E42',pct:100},
}

export default function PasswordChecker() {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!password) { setResult(null); return }
    const t = setTimeout(() => checkPassword(password).then(setResult).catch(()=>{}), 300)
    return () => clearTimeout(t)
  }, [password])

  const s = result ? STRENGTH[result.strength] : null

  return (
    <div style={{maxWidth:720}}>
      <p style={{color:'#8A847C',fontSize:12,marginBottom:20}}>Analyze password strength — nothing is stored or transmitted.</p>
      <div className="nk-panel" style={{marginBottom:16}}>
        <label className="nk-label">Password</label>
        <div style={{position:'relative'}}>
          <input
            type={show?'text':'password'}
            className="nk-input"
            placeholder="Enter a password to test"
            value={password}
            onChange={e=>setPassword(e.target.value)}
            style={{paddingRight:42}}
          />
          <button onClick={()=>setShow(!show)} style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#8A847C',fontSize:13,padding:0}}>
            {show?'🙈':'👁'}
          </button>
        </div>
      </div>

      {result&&(
        <div className="nk-panel">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
            <span style={{fontWeight:700,fontSize:16,color:s.color}}>{result.strength}</span>
            <span style={{fontSize:12,color:'#8A847C'}}>{result.score}/{result.max_score} criteria met</span>
          </div>
          <div style={{height:6,background:'#E4DFD3',borderRadius:20,overflow:'hidden',marginBottom:18}}>
            <div style={{height:'100%',width:`${s.pct}%`,background:s.color,borderRadius:20,transition:'width 0.4s ease'}}/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px 16px',marginBottom:12}}>
            {Object.entries(result.checks).map(([key,passed])=>(
              <div key={key} style={{display:'flex',alignItems:'center',gap:8,fontSize:13}}>
                <span style={{color:passed?'#4A8C5C':'#D6D0C4',fontSize:15}}>{passed?'●':'○'}</span>
                <span style={{color:passed?'#1A1A1A':'#8A847C'}}>{LABELS[key]}</span>
              </div>
            ))}
          </div>
          <div style={{fontSize:11,color:'#8A847C',fontFamily:'JetBrains Mono,monospace'}}>
            entropy estimate: {result.entropy_estimate} bits
          </div>
        </div>
      )}
    </div>
  )
}
