import { useEffect, useMemo, useState } from 'react'
import PortScanner    from './components/PortScanner'
import WHOISLookup    from './components/WHOISLookup'
import DNSLookup      from './components/DNSLookup'
import SubdomainEnum  from './components/SubdomainEnum'
import HeaderAnalyzer from './components/HeaderAnalyzer'
import SSLChecker     from './components/SSLChecker'
import PasswordChecker from './components/PasswordChecker'
import HashGenerator  from './components/HashGenerator'
import HashCracker    from './components/HashCracker'
import URLReputation  from './components/URLReputation'
import ReportGenerator from './components/ReportGenerator'
import Dashboard      from './components/Dashboard'
import Terminal       from './components/Terminal'

/* ── Icons (minimal line, currentColor) ────────────────────────────────────── */
const I = {
  paw: (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <ellipse cx="8" cy="11" rx="3.2" ry="2.6"/>
      <circle cx="3.5" cy="8" r="1.2"/><circle cx="12.5" cy="8" r="1.2"/>
      <circle cx="5.5" cy="4.5" r="1.1"/><circle cx="10.5" cy="4.5" r="1.1"/>
    </svg>
  ),
  logo: (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="26" height="26" rx="8" fill="#181825" stroke="#cba6f7" strokeWidth="1.2"/>
      <path d="M10 12V8l4 4M22 12V8l-4 4" stroke="#cba6f7" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="13" cy="17" r="1.2" fill="#cba6f7"/>
      <circle cx="19" cy="17" r="1.2" fill="#cba6f7"/>
      <path d="M14 21c.8.8 3.2.8 4 0" stroke="#fab387" strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M8 17h3M8 19h2.5M21 17h3M21.5 19H24" stroke="#a6adc8" strokeWidth=".7" strokeLinecap="round" opacity=".7"/>
    </svg>
  ),
  search: (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.4" stroke="currentColor" strokeWidth="1.3"/><path d="M9.3 9.3L12 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
  ),
  chev: (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="chev"><path d="M2.5 4l2.5 2.5L7.5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  terminal: (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><rect x="1" y="2.5" width="12" height="9" rx="1.6" stroke="currentColor" strokeWidth="1.2"/><path d="M3.5 5.5L5.5 7 3.5 8.5M6.5 9h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  star: (filled) => (
    <svg width="12" height="12" viewBox="0 0 12 12" fill={filled ? 'var(--ctp-yellow)' : 'none'}>
      <path d="M6 1.5l1.4 2.9 3.1.5-2.3 2.2.5 3.1L6 8.7 3.3 10.2l.5-3.1-2.3-2.2 3.1-.5z" stroke={filled ? 'var(--ctp-yellow)' : 'currentColor'} strokeWidth="1" strokeLinejoin="round"/>
    </svg>
  ),
}

/* ── Tool registry ─────────────────────────────────────────────────────────── */
const TOOLS = [
  { id: 'dashboard', label: 'Dashboard',        group: 'Overview',  shortcut: '⌘1' },
  { id: 'port',      label: 'Port Scanner',     group: 'Network',   shortcut: '⌘2', component: PortScanner },
  { id: 'whois',     label: 'WHOIS Lookup',     group: 'Network',   shortcut: '⌘3', component: WHOISLookup },
  { id: 'dns',       label: 'DNS Lookup',       group: 'Network',   shortcut: '⌘4', component: DNSLookup },
  { id: 'subdomain', label: 'Subdomain Enum',   group: 'Network',                 component: SubdomainEnum },
  { id: 'headers',   label: 'Header Analyzer',  group: 'Web',                     component: HeaderAnalyzer },
  { id: 'ssl',       label: 'SSL Checker',      group: 'Web',                     component: SSLChecker },
  { id: 'url',       label: 'URL Reputation',   group: 'Web',                     component: URLReputation },
  { id: 'password',  label: 'Password Strength',group: 'Passwords',               component: PasswordChecker },
  { id: 'hash',      label: 'Hash Generator',   group: 'Crypto',                  component: HashGenerator },
  { id: 'crack',     label: 'Hash Cracker',     group: 'Crypto',                  component: HashCracker },
  { id: 'report',    label: 'Report Generator', group: 'Reports',                 component: ReportGenerator },
]

const GROUPS = ['Overview', 'Network', 'Web', 'Crypto', 'Passwords', 'Reports']

/* ── Persistence helpers ───────────────────────────────────────────────────── */
const store = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save  = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

/* ── Main App ──────────────────────────────────────────────────────────────── */
export default function App() {
  const [active, setActive]         = useState('dashboard')
  const [search, setSearch]         = useState('')
  const [collapsed, setCollapsed]   = useState({}) // per-group
  const [favs, setFavs]             = useState(() => store('nk.favs', ['port','ssl','hash']))
  const [termOpen, setTermOpen]     = useState(false)
  const [now, setNow]               = useState(() => new Date())

  useEffect(() => { save('nk.favs', favs) }, [favs])
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key === 'k') { e.preventDefault(); document.getElementById('nk-search')?.focus() }
      if (mod && e.key === '`') { e.preventDefault(); setTermOpen(o => !o) }
      if (mod && e.key === '1') { e.preventDefault(); setActive('dashboard') }
      if (mod && e.key === '2') { e.preventDefault(); setActive('port') }
      if (mod && e.key === '3') { e.preventDefault(); setActive('whois') }
      if (mod && e.key === '4') { e.preventDefault(); setActive('dns') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return TOOLS
    return TOOLS.filter(t => t.label.toLowerCase().includes(q) || t.group.toLowerCase().includes(q))
  }, [search])

  const activeTool = TOOLS.find(t => t.id === active)
  const ActiveComp = activeTool?.component
  const isFav = (id) => favs.includes(id)
  const toggleFav = (id) => setFavs(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id])

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'var(--bg)', color:'var(--text)' }}>

      {/* ── Sidebar (VS Code style) ────────────────────────────── */}
      <aside className="nk-side" style={{ width:260, minWidth:260, display:'flex', flexDirection:'column' }}>
        {/* Brand */}
        <div style={{ padding:'14px 16px', display:'flex', alignItems:'center', gap:10, borderBottom:'1px solid var(--border-soft)' }}>
          {I.logo}
          <div style={{ lineHeight:1.1 }}>
            <div style={{ fontWeight:700, fontSize:14, letterSpacing:'-0.01em' }}>NekoSec</div>
            <div style={{ fontSize:10, color:'var(--text-mute)', letterSpacing:'.14em', marginTop:2 }}>PENTEST SUITE</div>
          </div>
        </div>

        {/* Search */}
        <div style={{ padding:'10px 12px 6px', position:'relative' }}>
          <span style={{ position:'absolute', left:22, top:'50%', transform:'translateY(-50%)', color:'var(--text-mute)' }}>{I.search}</span>
          <input
            id="nk-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tools"
            className="nk-input"
            style={{ paddingLeft:30, fontFamily:'inherit', fontSize:12.5 }}
          />
          <span style={{
            position:'absolute', right:20, top:'50%', transform:'translateY(-50%)',
            fontSize:10, color:'var(--text-mute)', fontFamily:"'JetBrains Mono',monospace",
            border:'1px solid var(--border-soft)', borderRadius:4, padding:'1px 5px', background:'var(--ctp-surface0)',
          }}>⌘K</span>
        </div>

        {/* Nav groups */}
        <nav style={{ flex:1, overflowY:'auto', padding:'4px 8px' }}>
          {GROUPS.map(group => {
            const items = filtered.filter(t => t.group === group)
            if (!items.length && !search) {
              // Show placeholder empty groups per brief (Forensics/Settings)
              if (!['Forensics','Settings'].includes(group)) return null
              return (
                <div key={group} style={{ marginBottom:2 }}>
                  <div className="nk-side-group-label collapsed">
                    <span style={{ display:'inline-flex' }}>{I.chev}</span>
                    <span>{group}</span>
                    <span style={{ marginLeft:'auto', fontSize:9, color:'var(--text-mute)' }}>soon</span>
                  </div>
                </div>
              )
            }
            if (!items.length) return null
            const isCollapsed = !!collapsed[group]
            return (
              <div key={group} style={{ marginBottom:2 }}>
                <div
                  className={`nk-side-group-label${isCollapsed ? ' collapsed' : ''}`}
                  onClick={() => setCollapsed(c => ({ ...c, [group]: !c[group] }))}
                >
                  <span style={{ display:'inline-flex' }}>{I.chev}</span>
                  <span>{group}</span>
                </div>
                {!isCollapsed && items.map(tool => (
                  <button
                    key={tool.id}
                    onClick={() => setActive(tool.id)}
                    className={`nav-item${active === tool.id ? ' active' : ''}`}
                  >
                    <span style={{ color: active === tool.id ? 'var(--ctp-mauve)' : 'var(--text-mute)', display:'inline-flex' }}>{I.paw}</span>
                    <span style={{ flex:1 }}>{tool.label}</span>
                    <span
                      onClick={(e) => { e.stopPropagation(); toggleFav(tool.id) }}
                      title={isFav(tool.id) ? 'Unstar' : 'Star'}
                      style={{ display:'inline-flex', color:'var(--text-mute)' }}
                    >{I.star(isFav(tool.id))}</span>
                    {tool.shortcut && <span className="kbd">{tool.shortcut}</span>}
                  </button>
                ))}
              </div>
            )
          })}
        </nav>

        {/* Bottom bar */}
        <div style={{ padding:'8px 10px', borderTop:'1px solid var(--border-soft)', display:'flex', alignItems:'center', gap:8 }}>
          <button className="nk-btn-ghost" style={{ flex:1, justifyContent:'center' }} onClick={() => setTermOpen(o => !o)}>
            {I.terminal} Terminal <span className="kbd" style={{ marginLeft:6 }}>⌘`</span>
          </button>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────────── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0 }}>
        {/* Topbar */}
        <header style={{
          height:52, padding:'0 22px', display:'flex', alignItems:'center', justifyContent:'space-between',
          background:'var(--bg)', borderBottom:'1px solid var(--border-soft)', flexShrink:0,
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, minWidth:0 }}>
            <span style={{ fontSize:11, color:'var(--text-mute)', fontFamily:"'JetBrains Mono',monospace" }}>
              <span style={{ color:'var(--ctp-green)' }}>neko@nekosec</span>
              <span>:</span>
              <span style={{ color:'var(--ctp-blue)' }}>~/{activeTool?.group?.toLowerCase()}</span>
              <span>$</span>
            </span>
            <h1 style={{ margin:0, fontSize:14, fontWeight:600, letterSpacing:'-0.01em' }}>{activeTool?.label}</h1>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:11, color:'var(--text-mute)', fontFamily:"'JetBrains Mono',monospace" }}>
              {now.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
            </span>
            <div style={{ display:'flex', alignItems:'center', gap:6, background:'var(--ctp-surface0)', border:'1px solid var(--border-soft)', borderRadius:999, padding:'3px 10px' }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--ctp-green)', boxShadow:'0 0 8px var(--ctp-green)' }}/>
              <span style={{ fontSize:11, color:'var(--text-dim)' }}>backend online</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex:1, overflowY:'auto', padding:'24px 28px' }}>
          <div key={active} className="fade-rise">
            {active === 'dashboard' ? (
              <Dashboard onOpenTool={setActive} favourites={favs} tools={TOOLS.filter(t => t.component)}/>
            ) : ActiveComp ? (
              <div style={{ maxWidth:960 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
                  <div>
                    <div style={{ fontSize:11, letterSpacing:'.12em', textTransform:'uppercase', color:'var(--ctp-mauve)' }}>{activeTool.group}</div>
                    <h2 style={{ margin:'2px 0 0', fontSize:20, fontWeight:600, letterSpacing:'-0.02em' }}>{activeTool.label}</h2>
                  </div>
                  <button className="nk-btn-ghost" onClick={() => toggleFav(activeTool.id)}>
                    {I.star(isFav(activeTool.id))} {isFav(activeTool.id) ? 'Starred' : 'Star'}
                  </button>
                </div>
                <div className="whisker"/>
                <ActiveComp/>
              </div>
            ) : null}
          </div>

          {/* Terminal drawer */}
          {termOpen && (
            <div style={{ marginTop:24, maxWidth:960 }}>
              <Terminal onClose={() => setTermOpen(false)}/>
            </div>
          )}
        </main>

        {/* Status bar */}
        <footer style={{
          height:24, padding:'0 14px', display:'flex', alignItems:'center', gap:14,
          background:'var(--ctp-mantle)', borderTop:'1px solid var(--border-soft)',
          fontSize:11, color:'var(--text-mute)', fontFamily:"'JetBrains Mono',monospace",
        }}>
          <span style={{ color:'var(--ctp-mauve)' }}>◆ NekoSec</span>
          <span>UTF-8</span>
          <span>LF</span>
          <span style={{ marginLeft:'auto' }}>⌘K search · ⌘` terminal · ⌘1 dashboard</span>
        </footer>
      </div>
    </div>
  )
}
