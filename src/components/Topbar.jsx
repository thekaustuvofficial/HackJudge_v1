import { useTheme } from '../hooks/useTheme';
import { ThemeToggle, Btn } from './ui';
import { LogOut, Zap } from 'lucide-react';

export function Topbar({ title, sub, right, onLogout }) {
  const { theme, toggle } = useTheme();
  return (
    <div style={{
      position:'sticky', top:0, zIndex:50,
      background:'var(--bg)',
      borderBottom:'1px solid var(--border)',
      backdropFilter:'blur(16px)',
      WebkitBackdropFilter:'blur(16px)',
    }}>
      <div style={{
        maxWidth: 'var(--page-max)',
        margin: '0 auto',
        padding: '14px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          {/* Brand mark */}
          <div style={{
            width:34, height:34, borderRadius:10,
            background:'linear-gradient(135deg, var(--accent-dim), var(--accent))',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 2px 12px rgba(212,168,67,.3)',
            flexShrink:0,
          }}>
            <Zap size={16} color="#1a1410" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:16, color:'var(--text)', lineHeight:1.2, letterSpacing:'-.01em' }}>{title}</div>
            {sub && <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginTop:2, letterSpacing:'.02em' }}>{sub}</div>}
          </div>
          {right && <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:8 }}>{right}</div>}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:12, color:'var(--text3)', fontWeight:500, display:'none md:inline' }}>{theme==='dark'?'Light':'Dark'}</span>
          <ThemeToggle theme={theme} toggle={toggle} />
          {onLogout && (
            <Btn size="sm" variant="ghost" onClick={onLogout} style={{ padding:'7px 10px' }}>
              <LogOut size={14} />
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}

export function TabBar({ tabs, active, onChange }) {
  return (
    <div style={{
      display:'flex', background:'var(--bg2)',
      borderBottom:'1px solid var(--border)',
      overflowX:'auto', scrollbarWidth:'none',
      padding:'0 12px',
    }}>
      {tabs.map(tab => (
        <button key={tab.id} onClick={()=>onChange(tab.id)}
          style={{
            display:'flex', alignItems:'center', gap:7,
            padding:'13px 16px', fontSize:13, fontWeight:600,
            color: active===tab.id ? 'var(--accent)' : 'var(--text3)',
            borderBottom: `2px solid ${active===tab.id ? 'var(--accent)' : 'transparent'}`,
            marginBottom:-1, cursor:'pointer', whiteSpace:'nowrap',
            background:'none', border:'none',
            borderBottomStyle:'solid',
            borderBottomWidth:2,
            borderBottomColor: active===tab.id ? 'var(--accent)' : 'transparent',
            transition:'color .18s, border-color .18s',
            fontFamily:'var(--font-body)', letterSpacing:'.01em',
          }}
          onMouseEnter={e => { if (active!==tab.id) e.currentTarget.style.color='var(--text2)'; }}
          onMouseLeave={e => { if (active!==tab.id) e.currentTarget.style.color='var(--text3)'; }}
        >
          <tab.icon size={14} />
          {tab.label}
        </button>
      ))}
    </div>
  );
}
