import React, { useMemo } from 'react';
import { useEvent, activeRound, getAvg, getJudgeTotal } from '../../store/index.jsx';
import { Badge, Motion, ProgressBar } from '../../components/ui';
import { Users, CheckCircle, AlertTriangle } from 'lucide-react';

export default function LiveMatrix() {
  const ev = useEvent();
  const round = activeRound(ev);

  if (!round) return (
    <div className="py-20 text-center opacity-50">
      <Users className="mx-auto mb-4" size={48} />
      <h3 className="text-xl font-display">No Round Active</h3>
      <p className="text-sm">Start a round in the Pre-Event tab to see live data.</p>
    </div>
  );

  const teams = ev.teams.filter(t => round.activeTeamIds.includes(t.id));
  const judges = ev.judges; // All judges in the event

  // Heatmap Data: Judge progress
  const judgeProgress = useMemo(() => {
    return judges.map(j => {
      const scoredForThisRound = teams.filter(t => {
        const s = round.scores?.[j.id]?.[t.id];
        return s && Object.keys(s).length > 0;
      }).length;
      return { ...j, scored: scoredForThisRound };
    });
  }, [judges, teams, round]);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Progress Heatmap */}
      <section>
        <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--text3)] mb-6 flex items-center gap-2">
          <CheckCircle size={14} className="text-[var(--teal)]" /> Judge Progress Heatmap
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {judgeProgress.map((j, i) => (
            <Motion key={j.id} delay={i} type="fadeUp">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-sm text-[var(--text)]">{j.name}</span>
                  <span className="text-[var(--text3)] text-xs font-bold">{j.scored}/{teams.length} teams</span>
                </div>
                <ProgressBar pct={(j.scored / teams.length) * 100} variant={j.scored === teams.length ? 'teal' : 'default'} />
              </div>
            </Motion>
          ))}
        </div>
      </section>

      {/* Scoring Matrix */}
      <section className="overflow-x-auto pb-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--text3)] mb-6 flex items-center gap-2">
          <AlertTriangle size={14} className="text-[var(--amber)]" /> Disparity Matrix
        </h2>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left py-3 px-4 text-[var(--text3)] text-[10px] uppercase tracking-wider sticky left-0 bg-[var(--bg)] z-10 w-40">Team</th>
              {judges.map(j => (
                <th key={j.id} className="py-3 px-4 text-[var(--text3)] text-[10px] uppercase tracking-wider">{j.name}</th>
              ))}
              <th className="py-3 px-4 text-[var(--text)] text-[10px] uppercase tracking-wider font-bold">AVG</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((t, idx) => {
              const avg = getAvg(ev, round.id, t.id);
              return (
                <tr key={t.id} className="border-b border-[var(--border)] group">
                  <td className="py-4 px-4 sticky left-0 bg-[var(--bg)] group-hover:bg-[var(--surface)] transition-colors">
                     <span className="text-xs font-bold text-[var(--text)]">{t.name}</span>
                  </td>
                  {judges.map(j => {
                    const score = getJudgeTotal(ev, round.id, j.id, t.id);
                    const diff = Math.abs(score - avg);
                    const isDeviant = score > 0 && diff > 2.5;

                    return (
                      <td key={j.id} className="py-4 px-4 text-center">
                        <div className={`
                          inline-flex items-center justify-center w-10 h-10 rounded-lg text-xs font-bold border
                          ${score === 0 ? 'bg-transparent border-dashed border-[var(--border)] text-[var(--text3)]' 
                            : isDeviant ? 'bg-[var(--amber-s)] border-[var(--amber)] text-[var(--amber)] animate-pulse'
                            : 'bg-[var(--surface2)] border-[var(--border)] text-[var(--text2)]'
                          }
                        `}>
                          {score || '—'}
                        </div>
                      </td>
                    );
                  })}
                  <td className="py-4 px-4 text-center bg-[var(--accent-s)]">
                    <span className="font-display text-lg text-[var(--accent)]">{avg || '—'}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
