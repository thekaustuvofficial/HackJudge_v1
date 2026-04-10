import React, { useState } from 'react';
import { useStore, useEvent, getAvg, sortedRounds } from '../../store/index.jsx';
import { Btn, Card, Empty, Motion, toast } from '../../components/ui';
import { Download, CheckSquare, Trophy, ChevronRight } from 'lucide-react';

export default function ResolutionTab() {
  const { dispatch } = useStore();
  const ev = useEvent();
  const rounds = sortedRounds(ev);
  const [roundId, setRoundId] = useState(rounds[rounds.length - 1]?.id || null);
  const [mode, setMode] = useState('topN');
  const [topN, setTopN] = useState(10);
  const [cutoff, setCutoff] = useState(50);
  const [manual, setManual] = useState({});

  if (!rounds.length) return (
    <div className="py-20 text-center opacity-50">
      <Trophy className="mx-auto mb-4" size={48} />
      <h3 className="text-xl font-display">No Results Yet</h3>
      <p className="text-sm">Complete a round to begin resolution.</p>
    </div>
  );

  const round = ev.rounds[roundId] || ev.rounds[rounds[rounds.length - 1]?.id];
  const teams = ev.teams.filter(t => round.activeTeamIds.includes(t.id));
  const sorted = [...teams].sort((a, b) => getAvg(ev, round.id, b.id) - getAvg(ev, round.id, a.id));

  const getSelected = () => {
    if (mode === 'topN') return sorted.slice(0, topN).map(t => t.id);
    if (mode === 'cutoff') return sorted.filter(t => getAvg(ev, round.id, t.id) >= cutoff).map(t => t.id);
    return Object.keys(manual).filter(id => manual[id]);
  };
  
  const selected = getSelected();

  const exportCSV = () => {
    const headers = ['Rank', 'Team Name', 'Table', 'Track', 'Average Score'];
    const rows = sorted.map((t, i) => [
      i + 1,
      t.name,
      t.tableNumber || 'N/A',
      ev.tracks.find(tr => tr.id === t.trackId)?.name || 'N/A',
      getAvg(ev, round.id, t.id)
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `hackjudge_round_${round.number}_results.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast("Results exported as CSV");
  };

  return (
    <div className="space-y-8 animate-fade-in group">
      {/* Round Selector */}
      <div className="flex gap-2 p-1 bg-[var(--surface2)] rounded-2xl border border-[var(--border)] overflow-x-auto">
        {rounds.map(r => (
          <button
            key={r.id}
            onClick={() => { setRoundId(r.id); setManual({}); }}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${roundId === r.id ? 'bg-[var(--accent)] text-[#1a1410] shadow-lg' : 'text-[var(--text3)] hover:text-[var(--text2)]'}`}
          >
            Round {r.number}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="space-y-6">
          <Card>
            <div className="mb-6">
              <h3 className="font-display text-xl text-[var(--text)]">Shortlist Engine</h3>
              <p className="text-xs text-[var(--text3)] mt-1">Select teams to advance to the next stage.</p>
            </div>

            <div className="flex gap-2 mb-8">
              {['topN', 'cutoff', 'manual'].map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-3 px-2 rounded-xl text-[10px] font-bold uppercase tracking-widest border-2 transition-all ${mode === m ? 'bg-[var(--accent-s)] border-[var(--accent)] text-[var(--accent)]' : 'bg-[var(--surface2)] border-[var(--border)] text-[var(--text3)]'}`}
                >
                  {m.replace('topN', 'Top N').replace('cutoff', 'Cutoff')}
                </button>
              ))}
            </div>

            {mode === 'topN' && (
              <div className="p-4 bg-[var(--surface2)] rounded-xl border border-[var(--border)] flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--text2)]">Advance Top N</span>
                <input 
                  type="number" 
                  value={topN} 
                  onChange={e => setTopN(+e.target.value)} 
                  className="w-16 bg-[var(--bg)] border border-[var(--border2)] rounded-lg p-2 text-center text-sm font-display text-[var(--accent)] focus:border-[var(--accent)]"
                />
              </div>
            )}

            {mode === 'cutoff' && (
              <div className="p-4 bg-[var(--surface2)] rounded-xl border border-[var(--border)] flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--text2)]">Min Score Cutoff</span>
                <input 
                  type="number" 
                  value={cutoff} 
                  onChange={e => setCutoff(+e.target.value)} 
                  className="w-16 bg-[var(--bg)] border border-[var(--border2)] rounded-lg p-2 text-center text-sm font-display text-[var(--accent)] focus:border-[var(--accent)]"
                />
              </div>
            )}

            {mode === 'manual' && (
              <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                {sorted.map(t => (
                  <label key={t.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${manual[t.id] ? 'bg-[var(--accent-s)] border-[var(--accent)]' : 'bg-[var(--bg)] border-[var(--border)]'}`}>
                    <input type="checkbox" checked={!!manual[t.id]} onChange={e => setManual(m => ({ ...m, [t.id]: e.target.checked }))} className="accent-[var(--accent)]" />
                    <span className="text-xs font-bold text-[var(--text)] flex-1">{t.name}</span>
                    <span className="font-display text-[var(--accent)]">{getAvg(ev, round.id, t.id)}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="mt-8 space-y-3">
              <Btn full variant="success" className="py-4 font-bold" disabled={selected.length === 0} onClick={() => { dispatch({ type: 'SET_SHORTLIST', p: { roundId: round.id, teamIds: selected } }); toast(`${selected.length} teams advanced`); }}>
                <CheckSquare size={16} className="mr-2" /> Confirm Advance ({selected.length})
              </Btn>
              <Btn full variant="surface" className="py-4 font-bold text-[var(--text2)]" onClick={exportCSV}>
                <Download size={16} className="mr-2" /> Export to CSV
              </Btn>
            </div>
          </Card>
        </section>

        <section>
          <Card className="h-full">
            <h3 className="font-bold text-xs uppercase tracking-widest text-[var(--text3)] mb-6 flex items-center gap-2">
              Live Preview: Round {round.number} Standings
            </h3>
            <div className="space-y-3">
              {sorted.map((t, i) => {
                const isSelected = selected.includes(t.id);
                return (
                  <Motion key={t.id} delay={i} type="fadeUp">
                    <div className={`flex items-center gap-4 p-3 rounded-xl border transition-all ${isSelected ? 'bg-[var(--teal-s)] border-[var(--teal)] opacity-100' : 'bg-[var(--surface2)] border-transparent opacity-40'}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-display text-sm ${i < 3 ? 'bg-[var(--accent)] text-[#1a1410]' : 'bg-[var(--surface3)] text-[var(--text3)]'}`}>
                        {i + 1}
                      </div>
                      <div className="flex-1">
                         <div className="text-xs font-bold text-[var(--text)]">{t.name}</div>
                         <div className="text-[10px] text-[var(--text3)]">{ev.tracks.find(tr => tr.id === t.trackId)?.name || 'General'}</div>
                      </div>
                      <div className="font-display text-xl text-[var(--accent)]">{getAvg(ev, round.id, t.id)}</div>
                    </div>
                  </Motion>
                );
              })}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
