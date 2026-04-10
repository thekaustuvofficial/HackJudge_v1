import { useState } from 'react';
import { Zap, ChevronRight, Layout, Shield, Target } from 'lucide-react';
import { useStore } from '../store/index.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import { ThemeToggle, Btn, Input, Card, Motion, Alert, toast } from '../components/ui';

export default function Landing() {
  const { state, dispatch } = useStore();
  const { theme, toggle } = useTheme();
  const [view, setView] = useState('home');
  const [err, setErr] = useState('');
  const [cForm, setCForm] = useState({ name: '', email: '', password: '', description: '' });
  const [oForm, setOForm] = useState({ email: '', password: '' });
  const [jForm, setJForm] = useState({ email: '', password: '' });

  const go = v => { setView(v); setErr(''); };

  function createEvent() {
    if (!cForm.name.trim()) return setErr('Event name is required');
    if (!cForm.email.trim()) return setErr('Email is required');
    if (!cForm.password.trim() || cForm.password.length < 6) return setErr('Password must be at least 6 characters');
    dispatch({ type: 'CREATE_EVENT', p: { name: cForm.name, email: cForm.email, password: cForm.password, description: cForm.description } });
    toast('Event created — welcome to HackJudge');
  }

  function orgLogin() {
    const ev = Object.values(state.events).find(e => e.orgEmail === oForm.email && e.orgPassword === oForm.password);
    if (!ev) return setErr('Incorrect email or password');
    dispatch({ type: 'SET_USER', p: { type: 'organizer', eventId: ev.id } });
    toast(`Welcome back — ${ev.name}`);
  }

  function judgeLogin() {
    for (const ev of Object.values(state.events)) {
      const j = ev.judges.find(j => j.email === jForm.email && j.password === jForm.password);
      if (j) {
        dispatch({ type: 'SET_USER', p: { type: 'judge', judgeId: j.id, eventId: ev.id } });
        toast(`Signed in as ${j.name}`);
        return;
      }
    }
    setErr('No matching account found');
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col selection:bg-[var(--accent-s)] selection:text-[var(--accent)]">
      {/* ── Top Navigation ── */}
      <nav className="flex items-center justify-between px-8 py-6 border-b border-[var(--border)] bg-[var(--bg)]/10 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-dim)] to-[var(--accent)] flex items-center justify-center shadow-[0_4px_16px_rgba(212,168,67,0.3)]">
            <Zap size={20} className="text-[#1a1410]" strokeWidth={2.5} />
          </div>
          <span className="font-display text-2xl text-[var(--text)] tracking-tight">HackJudge</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text3)] hidden md:block">
            {theme === 'dark' ? 'Onyx Night' : 'Ivory Day'}
          </div>
          <ThemeToggle theme={theme} toggle={toggle} />
        </div>
      </nav>

      {/* ── Home Hero ── */}
      {view === 'home' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center mx-auto w-full max-w-6xl">
          <Motion type="fadeIn">
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-[var(--accent-dim)] bg-[var(--accent-s)] mb-10">
              <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse shadow-[0_0_8px_var(--accent)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Professional Evaluation Platform</span>
            </div>
          </Motion>

          <Motion delay={1}>
            <h1 className="font-display text-5xl md:text-8xl text-[var(--text)] leading-[0.95] mb-8 tracking-tight">
              Judges score.<br />
              Results <span className="text-[var(--accent)] font-italic">Ignited.</span>
            </h1>
          </Motion>

          <Motion delay={2}>
            <p className="text-lg md:text-xl text-[var(--text2)] max-w-2xl mb-16 leading-relaxed">
               Eliminate paper rubrics and manual tallying. A streamlined, local-first experience designed for high-stakes hackathons.
            </p>
          </Motion>

          {/* Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full px-4 mt-16 max-w-4xl">
            {[
              { label: 'Host Event', icon: Layout, sub: 'Setup & Manage', view: 'create', color: 'text-teal-400' },
              { label: 'Organizer', icon: Shield, sub: 'God-Mode Login', view: 'org', color: 'text-amber-400' },
              { label: 'Judge', icon: Target, sub: 'Submit Scores', view: 'judge', color: 'text-rose-400' },
            ].map((item, i) => (
              <Motion key={item.view} delay={i + 3} type="fadeUp">
                <Card 
                  hover 
                  onClick={() => go(item.view)} 
                  className="group relative overflow-hidden"
                >
                   <div className="flex flex-col items-center gap-4 text-center">
                      <div className={`p-4 rounded-xl bg-[var(--surface2)] border border-[var(--border)] group-hover:border-[var(--accent-dim)] transition-all ${item.color}`}>
                        <item.icon size={24} />
                      </div>
                      <div>
                        <div className="text-lg font-bold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">{item.label}</div>
                        <div className="text-xs text-[var(--text3)] mt-1">{item.sub}</div>
                      </div>
                   </div>
                </Card>
              </Motion>
            ))}
          </div>

          <Motion delay={7}>
             <div className="mt-20 opacity-20 flex items-center justify-center gap-12 w-full max-w-lg">
                <div className="h-[1px] flex-1 bg-[var(--text3)]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text3)] flex-shrink-0">Premium Build v2.0</span>
                <div className="h-[1px] flex-1 bg-[var(--text3)]" />
             </div>
          </Motion>
        </div>
      )}

      {/* ── Auth Views ── */}
      {view !== 'home' && (
        <div className="flex-1 flex items-center justify-center p-6 bg-[var(--bg)]">
          <Motion type="scaleIn" className="w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 shadow-2xl relative z-10">
            <button 
              onClick={() => go('home')}
              className="mb-4 text-xs font-bold text-[var(--text3)] hover:text-[var(--text)] transition-colors flex items-center gap-2 uppercase tracking-widest"
            >
              ← Back to Portal
            </button>

            <h2 className="font-display text-4xl text-[var(--text)] mb-6 leading-tight">
              {view === 'create' ? 'Host Event' : view === 'org' ? 'Organizer' : 'Judge'}
            </h2>
            <p className="text-sm text-[var(--text3)] mb-10 leading-relaxed">
              {view === 'create' ? 'Create a local evaluation session in seconds.' : 'Access your dashboard with your credentials.'}
            </p>

            {err && <Alert variant="error">{err}</Alert>}

            <div className="space-y-5">
              {view === 'create' && (
                <>
                  <Input label="Hackathon Name" value={cForm.name} onChange={e => setCForm(f => ({ ...f, name: e.target.value }))} />
                  <Input label="Your Email" type="email" value={cForm.email} onChange={e => setCForm(f => ({ ...f, email: e.target.value }))} />
                  <Input label="New Passcode" type="password" value={cForm.password} onChange={e => setCForm(f => ({ ...f, password: e.target.value }))} />
                  <Btn full size="lg" onClick={createEvent} className="mt-4">Ignite Event</Btn>
                </>
              )}

              {view === 'org' && (
                <>
                  <Input label="Email" type="email" value={oForm.email} onChange={e => setOForm(f => ({ ...f, email: e.target.value }))} />
                  <Input label="Passcode" type="password" value={oForm.password} onChange={e => setOForm(f => ({ ...f, password: e.target.value }))} />
                  <Btn full size="lg" onClick={orgLogin} className="mt-4">Enter God-Mode</Btn>
                </>
              )}

              {view === 'judge' && (
                <>
                  <Input label="Email" type="email" value={jForm.email} onChange={e => setJForm(f => ({ ...f, email: e.target.value }))} />
                  <Input label="Passcode" type="password" value={jForm.password} onChange={e => setJForm(f => ({ ...f, password: e.target.value }))} />
                  <Btn full size="lg" onClick={judgeLogin} className="mt-4">Start Judging</Btn>
                </>
              )}
            </div>
          </Motion>
        </div>
      )}
    </div>
  );
}
