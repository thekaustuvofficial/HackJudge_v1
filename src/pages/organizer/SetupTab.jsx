import { useState } from 'react';
import { Plus, ChevronDown, ChevronUp, Users, Layout, Shield, Target } from 'lucide-react';
import { useStore, useEvent } from '../../store/index.jsx';
import { Btn, Card, Input, Select, Textarea, SectionHead, Empty, Motion, Alert, ListRow, DelBtn, toast } from '../../components/ui';

/* ── row item name+sub ── */
function ItemInfo({ name, sub }) {
  return (
    <div>
      <div className="text-sm font-bold text-[var(--text)] tracking-tight">{name}</div>
      {sub && <div className="text-[10px] uppercase font-bold tracking-widest text-[var(--text3)] mt-0.5">{sub}</div>}
    </div>
  );
}

/* ── track chip ── */
function TrackChip({ name, trackId, tracks }) {
  const track = tracks?.find(t => t.id === trackId);
  if (!track) return null;
  return (
    <span className="text-[10px] font-bold text-[var(--accent)] bg-[var(--accent-s)] border border-[var(--accent-dim)] rounded-full px-3 py-0.5">
      {track.name}
    </span>
  );
}

// ── PARAMETERS ─────────────────────────────────────────────
function ParametersSection() {
  const { dispatch } = useStore();
  const ev = useEvent();
  const [form, setForm] = useState({ name: '', type: 'slider', min: '0', max: '10' });
  const set = k => v => setForm(f => ({ ...f, [k]: v }));
  const showRange = form.type === 'slider' || form.type === 'number';

  function add() {
    if (!form.name.trim()) { toast('Enter a parameter name'); return; }
    dispatch({ type: 'ADD_PARAM', p: { name: form.name, type: form.type, min: +form.min, max: +form.max } });
    setForm(f => ({ ...f, name: '' }));
    toast(`"${form.name}" added`);
  }

  return (
    <Card className="hover:border-[var(--accent-dim)] transition-colors">
      <SectionHead 
        title="Evaluation Criteria" 
        sub="Define how teams will be judged." 
        action={<div className="p-2 bg-[var(--accent-s)] rounded-lg"><Target size={18} className="text-[var(--accent)]" /></div>}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="md:col-span-2">
           <Input label="Name" value={form.name} placeholder="e.g. Innovation" onChange={e => set('name')(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
        </div>
        <Select label="Type" value={form.type} onChange={e => set('type')(e.target.value)}>
          <option value="slider">Score (1-10)</option>
          <option value="number">Numeric Input</option>
          <option value="grade">Grade (A+ to F)</option>
          <option value="text">Notes Only</option>
        </Select>
        {showRange && (
          <div className="flex gap-4">
             <Input label="Min" type="number" value={form.min} onChange={e => set('min')(e.target.value)} />
             <Input label="Max" type="number" value={form.max} onChange={e => set('max')(e.target.value)} />
          </div>
        )}
      </div>
      <Btn size="md" full onClick={add} variant="primary"><Plus size={16} /> Add Parameter</Btn>

      <div className="mt-8 space-y-2">
        {ev.parameters.map((p, i) => (
          <ListRow key={p.id} delay={i}>
            <ItemInfo name={p.name} sub={p.type} />
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-bold text-[var(--text3)] uppercase tracking-widest">{p.min}-{p.max}</span>
               <DelBtn onClick={() => dispatch({ type: 'DEL_PARAM', p: p.id })} />
            </div>
          </ListRow>
        ))}
      </div>
    </Card>
  );
}

// ── TRACKS ─────────────────────────────────────────────────
function TracksSection() {
  const { dispatch } = useStore();
  const ev = useEvent();
  const [name, setName] = useState('');
  function add() { if (!name.trim()) return; dispatch({ type: 'ADD_TRACK', p: name }); setName(''); }
  return (
    <Card>
      <SectionHead title="Event Tracks" sub="Group teams into categories." action={<Layout size={18} className="text-[var(--teal)]" />} />
      <div className="flex gap-3 mb-6">
        <div className="flex-1">
          <Input value={name} placeholder="e.g. FinTech, Healthcare" onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
        </div>
        <Btn onClick={add} className="h-[48px] px-6"><Plus size={20} /></Btn>
      </div>
      <div className="flex flex-wrap gap-2">
        {ev.tracks.map(t => (
          <div key={t.id} className="flex items-center gap-3 bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-2 group hover:border-[var(--accent)] transition-all">
            <span className="text-sm font-bold text-[var(--accent)]">{t.name}</span>
            <button onClick={() => dispatch({ type: 'DEL_TRACK', p: t.id })} className="text-[var(--text3)] hover:text-rose-500">×</button>
          </div>
        ))}
        {ev.tracks.length === 0 && <p className="text-xs text-[var(--text3)]">No tracks added.</p>}
      </div>
    </Card>
  );
}

// ── JUDGES ─────────────────────────────────────────────────
function JudgesSection() {
  const { dispatch } = useStore();
  const ev = useEvent();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const set = k => v => setForm(f => ({ ...f, [k]: v }));
  
  function add() {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) { toast('Fill all fields'); return; }
    dispatch({ type: 'ADD_JUDGE', p: form });
    setForm({ name: '', email: '', password: '' });
  }

  return (
    <Card>
      <SectionHead title="Panel of Judges" sub="Create judge accounts." action={<Shield size={18} className="text-[var(--amber)]" />} />
      <div className="space-y-4 mb-6">
        <Input label="Name" value={form.name} placeholder="John Doe" onChange={e => set('name')(e.target.value)} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Email" type="email" value={form.email} placeholder="judge@hack.com" onChange={e => set('email')(e.target.value)} />
          <Input label="Passcode" value={form.password} placeholder="e.g. 1234" onChange={e => set('password')(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
        </div>
      </div>
      <Btn full onClick={add} variant="ghost"><Plus size={16} /> Add Judge</Btn>
      
      <div className="mt-8 space-y-2">
        {ev.judges.map((j, i) => (
          <ListRow key={j.id} delay={i}>
            <ItemInfo name={j.name} sub={j.email} />
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase font-mono tracking-widest">{j.password}</span>
              <DelBtn onClick={() => dispatch({ type: 'DEL_JUDGE', p: j.id })} />
            </div>
          </ListRow>
        ))}
      </div>
    </Card>
  );
}

// ── TEAMS ──────────────────────────────────────────────────
function TeamsSection() {
  const { dispatch } = useStore();
  const ev = useEvent();
  const [form, setForm] = useState({ name: '', trackId: '', tableNumber: '' });
  const [bulk, setBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');

  function add() {
    if (!form.name.trim()) { toast('Enter team name'); return; }
    dispatch({ type: 'ADD_TEAM', p: { name: form.name, trackId: form.trackId || null, tableNumber: form.tableNumber } });
    setForm(f => ({ ...f, name: '', tableNumber: '' }));
  }

  function importBulk() {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    dispatch({ type: 'ADD_TEAMS', p: lines.map(name => ({ name, trackId: null })) });
    setBulkText(''); setBulk(false);
    toast(`${lines.length} teams imported`);
  }

  return (
    <Card>
      <SectionHead 
        title="Teams & Tables" 
        sub={`${ev.teams.length} Registered`} 
        action={<Btn size="xs" variant="muted" onClick={() => setBulk(!bulk)}>{bulk ? 'Cancel' : 'Bulk'}</Btn>}
      />

      {bulk ? (
        <div className="space-y-4">
          <Textarea value={bulkText} onChange={e => setBulkText(e.target.value)} placeholder="One team per line..." />
          <Btn full onClick={importBulk} variant="primary">Import Teams</Btn>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
          <div className="md:col-span-2">
             <Input label="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} onKeyDown={e => e.key === 'Enter' && add()} />
          </div>
          <Input label="Table" value={form.tableNumber} onChange={e => setForm(f => ({ ...f, tableNumber: e.target.value }))} />
          <div className="flex items-end">
             <Btn full onClick={add} className="h-[48px]"><Plus size={20} /></Btn>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2">
        {ev.teams.map((t, i) => (
          <ListRow key={t.id} delay={i % 12}>
            <div className="flex items-center gap-3">
               <span className="text-xs font-bold text-[var(--accent)] bg-[var(--surface2)] px-2 py-1 rounded">#{t.tableNumber || i+1}</span>
               <span className="text-sm font-bold">{t.name}</span>
            </div>
            <DelBtn onClick={() => dispatch({ type: 'DEL_TEAM', p: t.id })} />
          </ListRow>
        ))}
      </div>
    </Card>
  );
}

export default function SetupTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20">
      <div className="space-y-6">
        <ParametersSection />
        <TracksSection />
      </div>
      <div className="space-y-6">
        <JudgesSection />
        <TeamsSection />
      </div>
    </div>
  );
}
