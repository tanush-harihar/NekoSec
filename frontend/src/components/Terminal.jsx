import { useEffect, useRef, useState } from 'react'

// Tiny syntax highlighter for the prompt line
function highlight(cmd) {
  const parts = cmd.split(' ')
  const [bin, ...args] = parts
  return (
    <>
      <span style={{ color:'var(--ctp-mauve)' }}>{bin}</span>
      {args.map((a,i) => (
        <span key={i} style={{ color: a.startsWith('-') ? 'var(--ctp-peach)' : 'var(--ctp-text)' }}> {a}</span>
      ))}
    </>
  )
}

const COMMANDS = {
  help: () => [
    { type:'ok',  text:'available commands:' },
    { type:'dim', text:'  help              show this message' },
    { type:'dim', text:'  clear             clear the terminal' },
    { type:'dim', text:'  scan <host>       run a quick port scan' },
    { type:'dim', text:'  whoami            print current operator' },
    { type:'dim', text:'  meow              🐾' },
  ],
  whoami:  () => [{ type:'text', text:'neko' }],
  meow:    () => [{ type:'ok', text:'Meow! Scan finished.' }],
}

export default function Terminal({ onClose }) {
  const [lines, setLines] = useState([
    { type:'dim', text:'NekoSec terminal — type `help` for commands.' },
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior:'smooth' })
  }, [lines, busy])

  const run = async () => {
    const cmd = input.trim()
    if (!cmd) return
    setLines(l => [...l, { type:'prompt', text: cmd }])
    setInput('')
    if (cmd === 'clear') { setLines([]); return }
    if (cmd.startsWith('scan ')) {
      setBusy(true)
      const host = cmd.slice(5).trim()
      setLines(l => [...l, { type:'dim', text:`scanning ${host} …` }])
      await new Promise(r => setTimeout(r, 900))
      setLines(l => [...l,
        { type:'ok', text:'  22/tcp   open   ssh' },
        { type:'ok', text:'  443/tcp  open   https' },
        { type:'ok', text:'Meow! Scan finished.' },
      ])
      setBusy(false)
      return
    }
    const fn = COMMANDS[cmd]
    if (fn) setLines(l => [...l, ...fn()])
    else setLines(l => [...l, { type:'err', text:`command not found: ${cmd}` }])
  }

  return (
    <div className="nk-term fade-rise">
      <div className="nk-term-head">
        <span className="nk-term-dot" style={{ background:'var(--ctp-red)' }}/>
        <span className="nk-term-dot" style={{ background:'var(--ctp-yellow)' }}/>
        <span className="nk-term-dot" style={{ background:'var(--ctp-green)' }}/>
        <span style={{ marginLeft:8 }}>neko@nekosec — zsh</span>
        <span style={{ flex:1 }}/>
        {onClose && (
          <button className="nk-btn-ghost" style={{ padding:'2px 8px', fontSize:11 }} onClick={onClose}>close</button>
        )}
      </div>
      <div className="nk-term-body" ref={bodyRef} onClick={() => inputRef.current?.focus()}>
        {lines.map((l,i) => {
          if (l.type === 'prompt') return (
            <div key={i}>
              <span className="nk-term-user">neko</span>
              <span className="nk-term-dim">@</span>
              <span className="nk-term-host">nekosec</span>
              <span className="nk-term-dim">:</span>
              <span className="nk-term-path">~</span>
              <span className="nk-term-dim">$ </span>
              {highlight(l.text)}
            </div>
          )
          return <div key={i} className={`nk-term-${l.type}`}>{l.text}</div>
        })}
        {/* Active input line */}
        <div>
          <span className="nk-term-user">neko</span>
          <span className="nk-term-dim">@</span>
          <span className="nk-term-host">nekosec</span>
          <span className="nk-term-dim">:</span>
          <span className="nk-term-path">~</span>
          <span className="nk-term-dim">$ </span>
          <input
            ref={inputRef}
            value={input}
            disabled={busy}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && run()}
            spellCheck={false}
            style={{
              background:'transparent', border:'none', outline:'none',
              color:'var(--text)', fontFamily:'inherit', fontSize:'inherit',
              width:'60%',
            }}
          />
          {!busy && <span className="nk-term-cursor"/>}
          {busy && <span className="paw-loader" style={{ marginLeft:8 }}><span>🐾</span><span>🐾</span><span>🐾</span></span>}
        </div>
      </div>
    </div>
  )
}
