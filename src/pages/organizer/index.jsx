import { useState } from 'react';
import { Settings, Activity, Trophy, Power, Play } from 'lucide-react';
import { useStore, useEvent, activeRound } from '../../store/index.jsx';
import { Topbar } from '../../components/Topbar';
import { Badge, Motion, Btn, toast } from '../../components/ui';
import SetupTab from './SetupTab';
import LiveMatrix from './LiveMatrix';
import ResolutionTab from './ResolutionTab';
import LockFailsafe from '../../components/LockFailsafe';

const TABS = [
  { id: 'pre-event', label: 'Pre-Event', icon: Settings },
  { id: 'live', label: 'Live Matrix', icon: Activity },
  { id: 'resolution', label: 'Resolution', icon: Trophy },
];

const STATUS_VAR = { setup: 'amber', active: 'teal', ended: 'default' };

export default function OrganizerDashboard() {
  const { state, dispatch } = useStore();
  const ev = useEvent();
  const [tab, setTab] = useState('pre-event');
  const [showLockFailsafe, setShowLockFailsafe] = useState(false);
  const round = activeRound(ev);

  const handleStartRound = () => {
    dispatch({ type: 'START_ROUND', p: null });
    toast(`Round ${ev.roundCount + 1} started!`);
  };

  const handleLockRound = () => {
    if (round) {
      dispatch({ type: 'LOCK_ROUND', p: round.id });
      toast(`Round ${round.number} locked successfully.`);
    }
  };

  const canStartRound = ev.parameters.length > 0 && ev.teams.length > 0 && ev.judges.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <Topbar
        title={ev.name}
        sub="Organiser God-Mode"
        right={
          <div className="flex items-center gap-3">
             <Badge variant={round?.status === 'active' ? 'teal' : 'default'}>Round {round?.number || 0}</Badge>
             <Badge variant={STATUS_VAR[ev.status] || 'default'}>{ev.status}</Badge>
          </div>
        }
        onLogout={() => dispatch({ type: 'LOGOUT' })}
      />

      {/* 3-Phase Navigation */}
      <div className="flex border-b border-[var(--border)] bg-[var(--surface)] sticky top-0 z-40">
        <div className="max-w-5xl mx-auto w-full flex px-6">
          {TABS.map(t => {
            const Icon = t.icon;
            const isActive = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`
                  flex-1 py-4 flex flex-col items-center gap-1 transition-all relative tap-highlight-none
                  ${isActive ? 'text-[var(--accent)]' : 'text-[var(--text3)] hover:text-[var(--text2)]'}
                `}
              >
                <Icon size={18} />
                <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{t.label}</span>
                {isActive && (
                  <Motion key={t.id} type="fadeIn">
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--accent)] rounded-t-full shadow-[0_-2px_10px_var(--accent)]" />
                  </Motion>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full p-6 pb-24 h-full relative">
        <div key={tab} className="anim-fade-up h-full">
           {tab === 'pre-event' && (
             <div className="space-y-6">
                {/* Round Control Header */}
                <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative group">
                   <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-s)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                   <div className="relative z-10">
                      <h2 className="font-display text-2xl">Round Control</h2>
                      <p className="text-sm text-[var(--text3)] max-w-sm mt-1">Ready the rubric and teams, then start the next phase of evaluation.</p>
                   </div>
                   <div className="flex gap-4 relative z-10 w-full md:w-auto">
                      {round?.status === 'active' ? (
                        <Btn variant="danger" className="font-bold py-5 px-10 flex-1 md:flex-none shadow-lg shadow-rose-900/20" onClick={() => setShowLockFailsafe(true)}>
                          <Power size={20} className="mr-3" /> Lock Round {round.number}
                        </Btn>
                      ) : (
                        <Btn variant="success" className="font-bold py-5 px-10 flex-1 md:flex-none shadow-lg shadow-teal-900/20" onClick={handleStartRound} disabled={!canStartRound}>
                          <Play size={20} className="mr-3" /> Start Round {ev.roundCount + 1}
                        </Btn>
                      )}
                   </div>
                </div>
                <SetupTab />
             </div>
           )}
           {tab === 'live' && <LiveMatrix />}
           {tab === 'resolution' && <ResolutionTab />}
        </div>
      </main>

      {showLockFailsafe && (
        <LockFailsafe 
          roundNumber={round?.number} 
          onConfirm={handleLockRound} 
          onClose={() => setShowLockFailsafe(false)} 
        />
      )}
    </div>
  );
}
