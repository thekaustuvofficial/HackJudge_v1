import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, SkipForward, Info, MapPin } from 'lucide-react';
import { useStore, useEvent, activeRound, GRADE_MAP } from '../store/index.jsx';
import { Topbar } from '../components/Topbar';
import { Btn, Badge, ProgressBar, Motion, toast } from '../components/ui';
import { TactileScorer } from '../components/TactileScorer';

const GRADES = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'];

function computeTotal(params, scores) {
  return params.reduce((sum, p) => {
    if (p.type === 'text') return sum;
    const v = scores[p.id];
    if (v === undefined || v === '') return sum;
    return sum + (p.type === 'grade' ? (GRADE_MAP[v] ?? 0) : Number(v));
  }, 0);
}

export default function JudgeDashboard() {
  const { state, dispatch } = useStore();
  const ev = useEvent();
  const { judgeId } = state.user;
  const judge = ev.judges.find(j => j.id === judgeId);
  const round = activeRound(ev);

  // Filter teams for this round
  const initialTeams = useMemo(() => {
    if (!round) return [];
    return ev.teams.filter(t => round.activeTeamIds.includes(t.id));
  }, [ev.teams, round]);

  const [orderedTeams, setOrderedTeams] = useState(initialTeams);

  // Sync ordered teams if round changes
  useEffect(() => {
    setOrderedTeams(initialTeams);
  }, [initialTeams]);

  const skipTeam = (teamId) => {
    setOrderedTeams(prev => {
      const team = prev.find(t => t.id === teamId);
      const others = prev.filter(t => t.id !== teamId);
      return [...others, team];
    });
    toast("Team moved to back of queue");
  };

  if (!round) return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <Topbar title={ev.name} sub={`Judge: ${judge?.name}`} onLogout={() => dispatch({ type: 'LOGOUT' })} />
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-[var(--amber-s)] border-[1.5px border-[var(--amber)] flex items-center justify-center animate-spin-slow">
           <div className="w-6 h-6 border-[2.5px] border-[var(--amber)] rounded-full border-t-transparent animate-spin" />
        </div>
        <div>
          <h2 className="font-display text-2xl mb-2 text-[var(--text)]">Waiting for a round</h2>
          <p className="text-sm text-[var(--text3)]">The organiser hasn't started a round yet.</p>
        </div>
      </div>
    </div>
  );

  const scoredCount = initialTeams.filter(t => {
    const s = round.scores?.[judgeId]?.[t.id];
    return s && Object.keys(s).length > 0;
  }).length;
  const pct = initialTeams.length ? (scoredCount / initialTeams.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-[var(--bg2)] flex flex-col items-center">
      <div className="w-full max-w-[var(--judge-max)] h-screen flex flex-col bg-[var(--bg)] shadow-2xl border-x border-[var(--border)] relative overflow-hidden">
      <Topbar
        title={ev.name}
        sub={judge?.name}
        right={<Badge variant={round.status === 'active' ? 'teal' : 'default'}>R{round.number}</Badge>}
        onLogout={() => dispatch({ type: 'LOGOUT' })}
      />
      
      <div className="px-6 py-3 bg-[var(--surface)] border-b border-[var(--border)] shrink-0 z-20">
        <ProgressBar pct={pct} label={`${scoredCount}/${initialTeams.length} Scored`} />
      </div>

      <div className="flex-1 snap-y-mandatory">
        {orderedTeams.map((team, idx) => (
          <TeamFlashcard
            key={team.id}
            team={team}
            idx={idx}
            totalTeams={orderedTeams.length}
            ev={ev}
            round={round}
            judgeId={judgeId}
            dispatch={dispatch}
            onSkip={() => skipTeam(team.id)}
          />
        ))}
        {orderedTeams.length === 0 && (
          <div className="h-full flex items-center justify-center p-12 text-center text-[var(--text3)]">
            No teams assigned to this round.
          </div>
        )}
      </div>
    </div>
  </div>
  );
}

function TeamFlashcard({ team, idx, totalTeams, ev, round, judgeId, dispatch, onSkip }) {
  const isLocked = round.status === 'locked';
  const existingScores = round.scores?.[judgeId]?.[team.id] || {};
  
  const initScores = () => {
    const init = {};
    ev.parameters.forEach(p => {
      init[p.id] = existingScores[p.id] !== undefined
        ? existingScores[p.id]
        : p.type === 'grade' ? 'A' : p.type === 'text' ? '' : p.min;
    });
    return init;
  };

  const [scores, setScores] = useState(initScores);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCheck, setShowCheck] = useState(false);

  const hasScored = Object.keys(existingScores).length > 0;
  const track = ev.tracks.find(t => t.id === team.trackId);
  const total = computeTotal(ev.parameters, scores);

  const updateScore = (paramId, val) => {
    if (isLocked) return;
    setScores(s => ({ ...s, [paramId]: val }));
  };

  const handleSave = () => {
    if (isLocked) return;
    setIsSubmitting(true);
    
    // Simulate slight delay for premium feel
    setTimeout(() => {
      ev.parameters.forEach(p => {
        dispatch({ type: 'SAVE_SCORE', p: { roundId: round.id, judgeId, teamId: team.id, paramId: p.id, value: scores[p.id] } });
      });
      setIsSubmitting(false);
      setShowCheck(true);
      toast(`Score saved for ${team.name}`);
      
      setTimeout(() => setShowCheck(false), 2000);
    }, 400);
  };

  return (
    <div className="h-full w-full snap-start flex flex-col relative shrink-0 overflow-hidden border-b border-[var(--border2)]">
      {/* Sticky Team Header */}
      <div className="sticky top-0 bg-[var(--bg2)]/90 backdrop-blur-md px-6 py-4 flex items-start justify-between border-b border-[var(--border)] z-10">
        <div>
           <div className="flex items-center gap-2 mb-1">
             <span className="text-[10px] font-bold tracking-widest text-[var(--accent)] uppercase flex items-center gap-1">
               <MapPin size={10} /> Table {team.tableNumber || 'N/A'}
             </span>
             {track && <Badge variant="default" className="text-[9px] py-0.5 px-2">{track.name}</Badge>}
           </div>
           <h2 className="font-display text-2xl text-[var(--text)] leading-tight">{team.name}</h2>
        </div>
        <div className="text-right">
           <div className="text-3xl font-display text-[var(--accent)] leading-none">{total.toFixed(0)}</div>
           <div className="text-[10px] font-bold text-[var(--text3)] uppercase tracking-wider mt-1">Points</div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 space-y-8">
        {ev.parameters.map((p, pIdx) => (
          <Motion key={p.id} delay={pIdx} type="fadeUp">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                  {p.name}
                  {p.description && <Info size={14} className="text-[var(--text3)]" />}
                </label>
                <Badge variant="surface" className="text-[10px]">{p.type}</Badge>
              </div>

              {p.type === 'slider' || p.type === 'number' ? (
                <TactileScorer 
                  value={Number(scores[p.id])} 
                  min={p.min} 
                  max={p.max} 
                  onChange={v => updateScore(p.id, v)} 
                  disabled={isLocked} 
                />
              ) : p.type === 'grade' ? (
                <div className="flex flex-wrap gap-2">
                  {GRADES.map(g => (
                    <button
                      key={g}
                      disabled={isLocked}
                      onClick={() => updateScore(p.id, g)}
                      className={`
                        w-12 h-12 rounded-xl font-display text-sm border-2 transition-all
                        ${scores[p.id] === g 
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-[#1a1410] scale-110 shadow-lg' 
                          : 'bg-[var(--surface2)] border-[var(--border)] text-[var(--text2)]'
                        }
                      `}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              ) : p.type === 'text' ? (
                <textarea
                  value={scores[p.id] || ''}
                  onChange={e => updateScore(p.id, e.target.value)}
                  disabled={isLocked}
                  placeholder="Notes..."
                  rows={3}
                  className="w-100 bg-[var(--surface2)] border-2 border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text)] focus:border-[var(--accent)] outline-none transition-colors"
                />
              ) : null}
            </div>
          </Motion>
        ))}
      </div>

      {/* Action Bar */}
      <div className="absolute bottom-0 left-0 right-0 p-6 pt-10 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/95 to-transparent z-10 mt-20">
         <div className="flex gap-3">
            <Btn 
              variant="surface" 
              className="flex-1 py-4 text-rose-400 border-rose-900/30 font-bold"
              onClick={onSkip}
              disabled={isLocked}
            >
              <SkipForward size={18} className="mr-2" /> Skip
            </Btn>
            <Btn 
              variant={hasScored ? 'success' : 'primary'} 
              className="flex-[2] py-4 font-bold relative overflow-hidden"
              onClick={handleSave}
              disabled={isLocked || isSubmitting}
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
              ) : hasScored ? (
                <><Check size={18} className="mr-2" /> Scored</>
              ) : (
                'Submit Score'
              )}
              {showCheck && (
                <div className="absolute inset-0 bg-green-500 flex items-center justify-center animate-check">
                  <Check size={32} className="text-white" />
                </div>
              )}
            </Btn>
         </div>
         <div className="text-center mt-3 flex items-center justify-center gap-1.5 text-[var(--text3)] text-[10px] font-bold uppercase tracking-widest">
            <span>Card {idx + 1} of {totalTeams}</span>
            <ChevronDown size={12} className="animate-bounce" />
         </div>
      </div>
    </div>
  );
}
