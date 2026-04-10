import { useEffect, useRef, useState } from 'react';

if (!document.getElementById('hj-anim-styles')) {
  const s = document.createElement('style');
  s.id = 'hj-anim-styles';
  s.textContent = `
    @keyframes checkBounce  { 0%{transform:scale(0)} 55%{transform:scale(1.2)} 75%{transform:scale(.92)} 100%{transform:scale(1)} }
    @keyframes spinSlowly   { to{transform:rotate(360deg)} }
    @keyframes toastIn      { from{opacity:0;transform:translateX(-50%) translateY(14px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  `;
  document.head.appendChild(s);
}

const PRESETS = {
  fadeUp:    [{ opacity:0, transform:'translateY(16px)' }, { opacity:1, transform:'translateY(0)' }],
  fadeIn:    [{ opacity:0 }, { opacity:1 }],
  scaleIn:   [{ opacity:0, transform:'scale(.94) translateY(8px)' }, { opacity:1, transform:'scale(1) translateY(0)' }],
  slideRight:[{ opacity:0, transform:'translateX(-12px)' }, { opacity:1, transform:'translateX(0)' }],
};

export function Motion({ children, type = 'fadeUp', delay = 0, style, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    el.style.opacity = '0';
    const a = el.animate(PRESETS[type] || PRESETS.fadeUp, {
      duration: 420, delay: delay * 55, fill: 'forwards',
      easing: 'cubic-bezier(.22,.68,0,1.15)',
    });
    return () => a.cancel();
  }, [type, delay]);
  return <div ref={ref} style={style} className={className}>{children}</div>;
}

/* ── BUTTON ─────────────────────────── */
const BSIZE = {
  xs: { padding: '5px 12px',  fontSize: 12, borderRadius: 8  },
  sm: { padding: '7px 15px',  fontSize: 13, borderRadius: 9  },
  md: { padding: '11px 22px', fontSize: 14, borderRadius: 11 },
  lg: { padding: '14px 30px', fontSize: 15, borderRadius: 12 },
};
const BVAR = {
  primary: { background:'var(--accent)',   color:'#1a1410', boxShadow:'0 2px 10px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.18)' },
  ghost:   { background:'var(--surface2)', color:'var(--text2)', border:'1.5px solid var(--border)', boxShadow:'var(--shadow-sm)' },
  danger:  { background:'var(--rose)',     color:'#fff',    boxShadow:'0 2px 10px rgba(224,96,85,.28)' },
  success: { background:'var(--teal)',     color:'#fff',    boxShadow:'0 2px 10px rgba(52,184,160,.28)' },
  outline: { background:'transparent',    color:'var(--accent)', border:'1.5px solid var(--accent)' },
  muted:   { background:'transparent',    color:'var(--text3)',  border:'1.5px solid var(--border)' },
};

export function Btn({ children, onClick, variant='primary', size='md', disabled=false, type='button', full=false, style, className }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={className}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.filter='brightness(1.1)'; e.currentTarget.style.transform='translateY(-1px)'; }}}
      onMouseLeave={e => { e.currentTarget.style.filter=''; e.currentTarget.style.transform=''; }}
      onMouseDown={e  => { e.currentTarget.style.transform='scale(.97)'; }}
      onMouseUp={e    => { e.currentTarget.style.transform=''; }}
      style={{
        display:'inline-flex', alignItems:'center', justifyContent:'center', gap:7,
        fontFamily:'var(--font-body)', fontWeight:600, letterSpacing:'.01em',
        cursor: disabled ? 'not-allowed' : 'pointer', border:'none', userSelect:'none',
        transition:'all .18s cubic-bezier(.22,.68,0,1.1)',
        opacity: disabled ? .42 : 1, width: full ? '100%' : undefined,
        ...BSIZE[size], ...BVAR[variant], ...style,
      }}>
      {children}
    </button>
  );
}

/* ── FIELD / INPUT ──────────────────── */
const I_BASE = {
  background:'var(--surface2)', border:'1.5px solid var(--border)',
  borderRadius:11, padding:'11px 15px',
  color:'var(--text)', fontSize:14, outline:'none', width:'100%',
  fontFamily:'var(--font-body)', lineHeight:1.55,
  transition:'border-color .18s, box-shadow .18s, background .18s',
};
const onF = e => { e.target.style.borderColor='var(--accent)'; e.target.style.boxShadow='0 0 0 3px var(--accent-s)'; e.target.style.background='var(--surface)'; };
const onB = e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow=''; e.target.style.background='var(--surface2)'; };

export function Field({ label, hint, children }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
      {label && <label style={{ fontSize:12, fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.08em' }}>{label}</label>}
      {children}
      {hint && <span style={{ fontSize:12, color:'var(--text3)', lineHeight:1.4 }}>{hint}</span>}
    </div>
  );
}

export function Input({ label, hint, ...p }) {
  return <Field label={label} hint={hint}><input {...p} style={{ ...I_BASE, ...p.style }} onFocus={onF} onBlur={onB} /></Field>;
}

export function Select({ label, hint, children, ...p }) {
  return (
    <Field label={label} hint={hint}>
      <select {...p} style={{ ...I_BASE, appearance:'none', paddingRight:38, cursor:'pointer',
        backgroundImage:`url("data:image/svg+xml,%3Csvg width='11' height='7' viewBox='0 0 11 7' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4.5 4.5L10 1' stroke='%23605a52' stroke-width='1.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
        backgroundRepeat:'no-repeat', backgroundPosition:'right 14px center',
        ...p.style }}
        onFocus={onF} onBlur={onB}>{children}</select>
    </Field>
  );
}

export function Textarea({ label, hint, ...p }) {
  return <Field label={label} hint={hint}><textarea {...p} style={{ ...I_BASE, resize:'vertical', minHeight:88, lineHeight:1.6, ...p.style }} onFocus={onF} onBlur={onB} /></Field>;
}

/* ── CARD ───────────────────────────── */
export function Card({ children, hover=false, onClick, style, className }) {
  const [h, setH] = useState(false);
  return (
    <div onClick={onClick} className={className}
      onMouseEnter={hover ? ()=>setH(true)  : undefined}
      onMouseLeave={hover ? ()=>setH(false) : undefined}
      style={{
        background:'var(--surface)',
        border:`1.5px solid ${h ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius:18, padding:'26px 28px',
        boxShadow: h ? 'var(--glow)' : 'var(--shadow-sm)',
        transform: h ? 'translateY(-3px)' : 'translateY(0)',
        transition:'border-color .22s, box-shadow .22s, transform .22s',
        cursor: hover ? 'pointer' : undefined, ...style,
      }}>{children}</div>
  );
}

/* ── SECTION HEADER ─────────────────── */
export function SectionHead({ title, sub, action }) {
  return (
    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:22 }}>
      <div>
        <h2 style={{ fontFamily:'var(--font-display)', fontSize:21, fontWeight:400, color:'var(--text)', lineHeight:1.15, letterSpacing:'-.01em' }}>{title}</h2>
        {sub && <p style={{ fontSize:13, color:'var(--text3)', marginTop:5, lineHeight:1.5 }}>{sub}</p>}
      </div>
      {action && <div style={{ marginLeft:16, flexShrink:0 }}>{action}</div>}
    </div>
  );
}

/* ── BADGE / STATUS PILL ──────────────────────────── */
const BVARS = {
  default:   { background:'var(--surface3)', color:'var(--text3)', border:'1px solid var(--border)' },
  gold:      { background:'var(--accent-s)', color:'var(--accent)', border:'1px solid var(--accent-dim)' },
  teal:      { background:'var(--teal-s)',   color:'var(--teal)',   border:'1px solid var(--teal)' },
  amber:     { background:'var(--amber-s)',  color:'var(--amber)',  border:'1px solid var(--amber)' },
  rose:      { background:'var(--rose-s)',   color:'var(--rose)',   border:'1px solid var(--rose)' },
  // Semantic Status Variants
  pending:   { background:'var(--surface3)', color:'var(--text3)', border:'1.5px solid var(--border)' },
  evaluating:{ background:'var(--amber-s)',  color:'var(--amber)',  border:'1.5px solid var(--amber)' },
  scored:    { background:'var(--teal-s)',   color:'var(--teal)',   border:'1.5px solid var(--teal)' },
  eliminated:{ background:'var(--rose-s)',   color:'var(--rose)',   border:'1.5px solid var(--rose)' },
};

export function Badge({ children, variant='default', className }) {
  const v = BVARS[variant] || BVARS.default;
  return (
    <span className={className} style={{ 
      ...v, 
      display:'inline-flex', alignItems:'center', gap:4, 
      padding:'3px 10px', borderRadius:99, fontSize:10, 
      fontWeight:800, letterSpacing:'.06em', textTransform:'uppercase' 
    }}>
      {children}
    </span>
  );
}

export function StatusPill({ status }) {
  const mapping = {
    'setup':      'pending',
    'active':     'evaluating',
    'scored':     'scored',
    'locked':     'scored',
    'eliminated': 'eliminated'
  };
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return <Badge variant={mapping[status.toLowerCase()] || 'default'}>{label}</Badge>;
}


/* ── ALERT ──────────────────────────── */
const AVARS = {
  warn:   { bg:'var(--amber-s)', b:'var(--amber)', c:'var(--amber)' },
  error:  { bg:'var(--rose-s)',  b:'var(--rose)',  c:'var(--rose)'  },
  success:{ bg:'var(--teal-s)', b:'var(--teal)',  c:'var(--teal)'  },
  info:   { bg:'var(--accent-s)',b:'var(--accent)',c:'var(--accent)'},
};
export function Alert({ children, variant='warn' }) {
  const v = AVARS[variant] || AVARS.warn;
  return <div style={{ background:v.bg, border:`1px solid ${v.b}`, color:v.c, borderRadius:11, padding:'12px 16px', fontSize:13, fontWeight:500, lineHeight:1.5, marginBottom:16 }}>{children}</div>;
}

/* ── EMPTY STATE ────────────────────── */
export function Empty({ icon:Icon, title, sub }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'44px 24px', textAlign:'center', gap:10 }}>
      {Icon && <div style={{ width:46, height:46, borderRadius:14, background:'var(--surface2)', border:'1.5px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center' }}><Icon size={20} style={{ color:'var(--text3)' }} /></div>}
      <p style={{ fontWeight:700, color:'var(--text2)', fontSize:14, marginTop:4 }}>{title}</p>
      {sub && <p style={{ fontSize:13, color:'var(--text3)', maxWidth:280, lineHeight:1.5 }}>{sub}</p>}
    </div>
  );
}

/* ── THEME TOGGLE ───────────────────── */
export function ThemeToggle({ theme, toggle }) {
  const d = theme === 'dark';
  return (
    <button onClick={toggle} title={`Switch to ${d?'light':'dark'} mode`}
      style={{ width:44, height:24, borderRadius:99, cursor:'pointer', background: d?'var(--surface3)':'var(--accent-s)', border:`1.5px solid ${d?'var(--border2)':'var(--accent-dim)'}`, position:'relative', transition:'background .3s, border-color .3s', flexShrink:0 }}>
      <span style={{ position:'absolute', top:2, left: d ? 2 : 22, width:16, height:16, borderRadius:'50%', background: d?'var(--text3)':'var(--accent)', transition:'left .3s cubic-bezier(.34,1.56,.64,1)', boxShadow:'0 1px 4px rgba(0,0,0,.3)' }} />
    </button>
  );
}

/* ── CHIP ROW ───────────────────────── */
export function ChipRow({ items, active, onSelect }) {
  return (
    <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:22 }}>
      {items.map(item => (
        <button key={item.id} onClick={()=>onSelect(item.id)}
          style={{ padding:'6px 16px', borderRadius:99, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'var(--font-body)', transition:'all .18s ease',
            background: active===item.id ? 'var(--accent)' : 'var(--surface2)',
            color: active===item.id ? '#1a1410' : 'var(--text3)',
            border:`1.5px solid ${active===item.id ? 'var(--accent)' : 'var(--border)'}`,
            boxShadow: active===item.id ? '0 2px 10px rgba(212,168,67,.28)' : 'var(--shadow-sm)',
          }}>{item.label}</button>
      ))}
    </div>
  );
}

/* ── PROGRESS BAR ───────────────────── */
export function ProgressBar({ pct, label }) {
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:7 }}>
        <span style={{ fontSize:13, color:'var(--text3)', fontWeight:500 }}>{label}</span>
        <span style={{ fontSize:13, color:'var(--accent)', fontWeight:700 }}>{Math.round(pct)}%</span>
      </div>
      <div style={{ height:6, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
        <div style={{ height:'100%', borderRadius:99, background:'linear-gradient(90deg, var(--accent-dim), var(--accent))', width:`${pct}%`, transition:'width .55s cubic-bezier(.22,.68,0,1.1)' }} />
      </div>
    </div>
  );
}

/* ── TOAST ──────────────────────────── */
let _setToast = null;
export function ToastContainer() {
  const [msg, setMsg] = useState(null);
  _setToast = setMsg;
  useEffect(() => { if (!msg) return; const t = setTimeout(()=>setMsg(null), 2800); return ()=>clearTimeout(t); }, [msg]);
  if (!msg) return null;
  return (
    <div style={{ position:'fixed', bottom:28, left:'50%', background:'var(--surface3)', border:'1.5px solid var(--border2)', color:'var(--text)', fontSize:13, fontWeight:500, padding:'12px 24px', borderRadius:12, boxShadow:'var(--shadow-lg)', zIndex:9999, maxWidth:'90vw', textAlign:'center', animation:'toastIn .28s cubic-bezier(.22,.68,0,1.1) both', letterSpacing:'.01em' }}>
      {msg}
    </div>
  );
}
export const toast = msg => _setToast?.(msg);

/* ── LIST ROW ───────────────────────── */
export function ListRow({ children, delay=0 }) {
  const [h, setH] = useState(false);
  return (
    <Motion delay={delay % 10} type="slideRight">
      <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
        style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background: h?'var(--surface2)':'transparent', border:`1px solid ${h?'var(--border2)':'var(--border)'}`, borderRadius:11, padding:'13px 16px', marginBottom:8, transition:'all .18s ease' }}>
        {children}
      </div>
    </Motion>
  );
}

/* ── DELETE BUTTON ──────────────────── */
export function DelBtn({ onClick }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{ background: h?'var(--rose-s)':'none', border:'none', cursor:'pointer', padding:'5px 7px', borderRadius:7, color: h?'var(--rose)':'var(--text3)', transition:'all .15s ease', display:'flex', alignItems:'center' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
    </button>
  );
}
