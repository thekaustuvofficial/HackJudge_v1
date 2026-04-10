import { useState } from 'react';
import { Play, Lock, BarChart2, CheckSquare } from 'lucide-react';
import { useStore, useEvent, getAvg, getJudgeTotal, sortedRounds } from '../../store/index.jsx';
import { Btn, Card, SectionHead, Empty, Alert, ChipRow, Motion, toast } from '../../components/ui';

/* ── ROUNDS ──────────────────────────────────────────── */
export function RoundsTab() {
  const { dispatch } = useStore();
  const ev = useEvent();
  const rounds = sortedRounds(ev);
  const latest = rounds[rounds.length-1] || null;
  const hasActive = latest?.status === 'active';
  const canStart = ev.parameters.length>0 && ev.teams.length>0 && ev.judges.length>0;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:22, paddingTop:24 }}>
      <Motion type="fadeUp">
        <Card>
          <SectionHead title="Round Control" sub="Start evaluation rounds, then lock them once all judges have finished scoring" />

          {!canStart && (
            <Alert variant="warn">
              To start a round you need at least one <strong>parameter</strong>, one <strong>judge</strong>, and one <strong>team</strong> — configure these in the Setup tab.
            </Alert>
          )}

          <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
            <Btn variant="success" disabled={!canStart||hasActive} onClick={()=>{ dispatch({ type:'START_ROUND', p:null }); toast(`Round ${ev.roundCount+1} started — judges can now score`); }}>
              <Play size={14} /> Start Round {ev.roundCount+1}
            </Btn>
            {hasActive && (
              <Btn variant="danger" onClick={()=>{ dispatch({ type:'LOCK_ROUND', p:latest.id }); toast('Round locked — head to Shortlist to advance teams'); }}>
                <Lock size={14} /> Lock Round {latest.number}
              </Btn>
            )}
          </div>

          {hasActive && (
            <p style={{ marginTop:14, fontSize:13, color:'var(--teal)', fontWeight:500 }}>
              Round {latest.number} is live — judges can score teams now.
            </p>
          )}
        </Card>
      </Motion>

      {rounds.length > 0 && (
        <Motion delay={1} type="fadeUp">
          <Card>
            <SectionHead title="Round History" />
            {rounds.map(r => {
              const judgesDone = Object.keys(r.scores).length;
              const isActive = r.status==='active';
              return (
                <div key={r.id} style={{
                  background: isActive ? 'var(--teal-s)' : 'var(--surface2)',
                  border:`1.5px solid ${isActive?'var(--teal)':'var(--border)'}`,
                  borderRadius:12, padding:'18px 20px', marginBottom:12, transition:'all .2s',
                }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                    <span style={{ fontFamily:'var(--font-display)', fontSize:19, color:'var(--text)' }}>Round {r.number}</span>
                    <span style={{
                      fontSize:11, fontWeight:700, borderRadius:99, padding:'4px 11px', letterSpacing:'.04em', textTransform:'uppercase',
                      background: isActive?'var(--teal-s)':r.status==='locked'?'var(--surface3)':'var(--amber-s)',
                      color: isActive?'var(--teal)':r.status==='locked'?'var(--text3)':'var(--amber)',
                      border:`1px solid ${isActive?'var(--teal)':r.status==='locked'?'var(--border)':'var(--amber)'}`,
                    }}>
                      {r.status==='locked' ? 'Locked' : r.status==='active' ? 'Active' : r.status}
                    </span>
                  </div>
                  <div style={{ display:'flex', gap:22, fontSize:13, color:'var(--text3)' }}>
                    <span>{r.activeTeamIds.length} teams</span>
                    <span>{judgesDone} judge{judgesDone!==1?'s':''} scored</span>
                    <span>{r.shortlistedTeamIds ? `${r.shortlistedTeamIds.length} shortlisted` : 'Not shortlisted yet'}</span>
                  </div>
                  {isActive && (
                    <div style={{ marginTop:14 }}>
                      <Btn size="sm" variant="danger" onClick={()=>{ dispatch({ type:'LOCK_ROUND', p:r.id }); toast('Round locked'); }}>
                        <Lock size={13} /> Lock Round
                      </Btn>
                    </div>
                  )}
                </div>
              );
            })}
          </Card>
        </Motion>
      )}
    </div>
  );
}

/* ── RESULTS ─────────────────────────────────────────── */
export function ResultsTab() {
  const ev = useEvent();
  const rounds = sortedRounds(ev);
  const [roundId, setRoundId] = useState(rounds[rounds.length-1]?.id || null);
  const [expanded, setExpanded] = useState(null);

  if (!rounds.length) return (
    <div style={{ paddingTop:48 }}>
      <Empty icon={BarChart2} title="No rounds started yet" sub="Start a round from the Rounds tab" />
    </div>
  );

  const round = ev.rounds[roundId] || ev.rounds[rounds[rounds.length-1]?.id];
  if (!round) return null;

  const teams = ev.teams.filter(t=>round.activeTeamIds.includes(t.id));
  const sorted = [...teams].sort((a,b)=>getAvg(ev,round.id,b.id)-getAvg(ev,round.id,a.id));

  const rankStyle = i => {
    if (i===0) return { background:'linear-gradient(135deg,#c9903a,#e8b86d)', color:'#1a1410' };
    if (i===1) return { background:'linear-gradient(135deg,#808080,#b4b4b4)', color:'#fff' };
    if (i===2) return { background:'linear-gradient(135deg,#8b4a1a,#c07840)', color:'#fff' };
    return { background:'var(--surface3)', color:'var(--text3)' };
  };

  return (
    <div style={{ paddingTop:24 }}>
      <ChipRow items={rounds.map(r=>({ id:r.id, label:`Round ${r.number}` }))} active={round.id} onSelect={id=>{ setRoundId(id); setExpanded(null); }} />
      <Motion type="scaleIn">
        <Card>
          <SectionHead title="Scoreboard" sub={`Round ${round.number} · ${teams.length} teams · Click a row to expand judge breakdown`} />
          {sorted.length===0 && <Empty icon={BarChart2} title="No scores yet" sub="Judges haven't submitted for this round" />}
          {sorted.map((t,i) => {
            const avg = getAvg(ev, round.id, t.id);
            const track = ev.tracks.find(tr=>tr.id===t.trackId);
            const isShortlisted = round.shortlistedTeamIds?.includes(t.id);
            const isExp = expanded===t.id;
            return (
              <div key={t.id} onClick={()=>setExpanded(isExp?null:t.id)}
                style={{
                  background: isShortlisted ? 'var(--teal-s)' : isExp ? 'var(--surface2)' : 'transparent',
                  border:`1.5px solid ${isShortlisted?'var(--teal)':isExp?'var(--accent)':'var(--border)'}`,
                  borderRadius:12, padding:'14px 16px', marginBottom:10,
                  cursor:'pointer', transition:'all .22s ease',
                }}
                onMouseEnter={e=>{ if(!isShortlisted&&!isExp){e.currentTarget.style.borderColor='var(--border2)';e.currentTarget.style.background='var(--surface2)'; }}}
                onMouseLeave={e=>{ if(!isShortlisted&&!isExp){e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.background='transparent'; }}}
              >
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:30, height:30, borderRadius:9, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, fontFamily:'var(--font-display)', ...rankStyle(i) }}>
                    {i+1}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                      <span style={{ fontSize:14, fontWeight:700, color:'var(--text)', letterSpacing:'-.01em' }}>{t.name}</span>
                      {track && <span style={{ fontSize:11, fontWeight:700, color:'var(--accent)', background:'var(--accent-s)', border:'1px solid var(--accent-dim)', borderRadius:99, padding:'2px 8px' }}>{track.name}</span>}
                      {isShortlisted && <span style={{ fontSize:11, fontWeight:700, color:'var(--teal)', background:'var(--teal-s)', border:'1px solid var(--teal)', borderRadius:99, padding:'2px 8px' }}>Advanced</span>}
                    </div>
                    <div style={{ fontSize:11, color:'var(--text3)', marginTop:3 }}>{isExp?'Click to collapse':'Click to see judge breakdown'}</div>
                  </div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:26, color:'var(--accent)', lineHeight:1, flexShrink:0 }}>{avg}</div>
                </div>
                {isExp && (
                  <div style={{ marginTop:12, paddingTop:12, borderTop:'1px solid var(--border)' }}>
                    {ev.judges.map(j => {
                      const total = getJudgeTotal(ev, round.id, j.id, t.id);
                      const hasScored = round.scores[j.id]?.[t.id];
                      return (
                        <div key={j.id} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', fontSize:13, borderBottom:'1px solid var(--border)' }}>
                          <span style={{ color:'var(--text2)' }}>{j.name}</span>
                          <span style={{ color:hasScored?'var(--text)':'var(--text3)', fontWeight:hasScored?700:400 }}>{hasScored?total:'—'}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      </Motion>
    </div>
  );
}

/* ── SHORTLIST ────────────────────────────────────────── */
export function ShortlistTab() {
  const { dispatch } = useStore();
  const ev = useEvent();
  const rounds = sortedRounds(ev);
  const [roundId, setRoundId] = useState(rounds[rounds.length-1]?.id || null);
  const [mode, setMode] = useState('topN');
  const [topN, setTopN] = useState(10);
  const [cutoff, setCutoff] = useState(50);
  const [manual, setManual] = useState({});

  if (!rounds.length) return (
    <div style={{ paddingTop:48 }}>
      <Empty icon={CheckSquare} title="No rounds yet" sub="Start and complete a round first" />
    </div>
  );

  const round = ev.rounds[roundId] || ev.rounds[rounds[rounds.length-1]?.id];
  if (!round) return null;

  const teams = ev.teams.filter(t=>round.activeTeamIds.includes(t.id));
  const sorted = [...teams].sort((a,b)=>getAvg(ev,round.id,b.id)-getAvg(ev,round.id,a.id));

  function preview() {
    if (mode==='topN')   return sorted.slice(0,topN).map(t=>t.id);
    if (mode==='cutoff') return sorted.filter(t=>getAvg(ev,round.id,t.id)>=cutoff).map(t=>t.id);
    return Object.keys(manual).filter(id=>manual[id]);
  }
  const selected = preview();

  const modeStyle = m => ({
    padding:'8px 18px', borderRadius:99, fontSize:13, fontWeight:600,
    cursor:'pointer', fontFamily:'var(--font-body)', transition:'all .18s ease',
    background: mode===m ? 'var(--accent)' : 'var(--surface2)',
    color: mode===m ? '#1a1410' : 'var(--text3)',
    border:`1.5px solid ${mode===m ? 'var(--accent)' : 'var(--border)'}`,
    boxShadow: mode===m ? '0 2px 10px rgba(212,168,67,.28)' : 'var(--shadow-sm)',
  });

  const numInput = { width:80, textAlign:'center', background:'var(--surface2)', border:'1.5px solid var(--border)', borderRadius:9, padding:'9px', color:'var(--text)', fontSize:14, outline:'none', fontFamily:'var(--font-body)' };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:22, paddingTop:24 }}>
      <ChipRow items={rounds.map(r=>({ id:r.id, label:`Round ${r.number}` }))} active={round.id} onSelect={id=>{ setRoundId(id); setManual({}); }} />

      <Motion type="fadeUp">
        <Card>
          <SectionHead title="Shortlisting Method" sub="Choose how teams advance to the next round" />
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:24 }}>
            <button style={modeStyle('topN')}   onClick={()=>setMode('topN')}>Top N</button>
            <button style={modeStyle('cutoff')} onClick={()=>setMode('cutoff')}>Score Cutoff</button>
            <button style={modeStyle('manual')} onClick={()=>setMode('manual')}>Manual</button>
          </div>

          {mode==='topN' && (
            <div style={{ display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
              <span style={{ fontSize:14, color:'var(--text2)' }}>Shortlist the top</span>
              <input type="number" value={topN} min={1} max={teams.length} onChange={e=>setTopN(+e.target.value)} style={numInput} />
              <span style={{ fontSize:14, color:'var(--text2)' }}>of {teams.length} teams</span>
            </div>
          )}

          {mode==='cutoff' && (
            <div style={{ display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
              <span style={{ fontSize:14, color:'var(--text2)' }}>Minimum average score ≥</span>
              <input type="number" value={cutoff} min={0} onChange={e=>setCutoff(+e.target.value)} style={numInput} />
            </div>
          )}

          {mode==='manual' && (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <p style={{ fontSize:13, color:'var(--text3)', marginBottom:4 }}>Toggle teams individually</p>
              {sorted.map(t => (
                <label key={t.id} style={{
                  display:'flex', alignItems:'center', gap:12, padding:'12px 14px',
                  borderRadius:11, cursor:'pointer',
                  border:`1.5px solid ${manual[t.id]?'var(--accent)':'var(--border)'}`,
                  background: manual[t.id]?'var(--accent-s)':'var(--surface2)',
                  transition:'all .18s ease',
                }}>
                  <input type="checkbox" checked={!!manual[t.id]} onChange={e=>setManual(m=>({...m,[t.id]:e.target.checked}))} style={{ accentColor:'var(--accent)', width:16, height:16, cursor:'pointer' }} />
                  <span style={{ flex:1, fontSize:14, fontWeight:600 }}>{t.name}</span>
                  <span style={{ fontFamily:'var(--font-display)', fontSize:20, color:'var(--accent)' }}>{getAvg(ev,round.id,t.id)}</span>
                </label>
              ))}
            </div>
          )}
        </Card>
      </Motion>

      <Motion delay={1} type="fadeUp">
        <Card>
          <SectionHead title="Preview" sub={`${selected.length} of ${teams.length} teams will advance`} />
          <div style={{ marginBottom:20 }}>
            {sorted.map((t,i) => {
              const inList = selected.includes(t.id);
              return (
                <div key={t.id} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'12px 14px', borderRadius:11, marginBottom:8,
                  border:`1.5px solid ${inList?'var(--teal)':'var(--border)'}`,
                  background: inList?'var(--teal-s)':'var(--surface2)',
                  opacity: inList?1:.45, transition:'all .28s ease',
                }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:11, color:'var(--text3)', width:22, textAlign:'center' }}>#{i+1}</span>
                    <span style={{ fontSize:14, fontWeight:600 }}>{t.name}</span>
                    {inList && <span style={{ fontSize:12, color:'var(--teal)', fontWeight:700 }}>✓</span>}
                  </div>
                  <span style={{ fontFamily:'var(--font-display)', fontSize:20, color:'var(--accent)' }}>{getAvg(ev,round.id,t.id)}</span>
                </div>
              );
            })}
          </div>
          <Btn full variant="success" disabled={selected.length===0} onClick={()=>{ dispatch({ type:'SET_SHORTLIST', p:{ roundId:round.id, teamIds:selected }}); toast(`${selected.length} teams confirmed for next round`); }}>
            <CheckSquare size={15} /> Confirm — {selected.length} teams advance
          </Btn>
          {round.shortlistedTeamIds && (
            <p style={{ textAlign:'center', fontSize:12, color:'var(--text3)', marginTop:12 }}>
              Previously: {round.shortlistedTeamIds.length} teams shortlisted. Confirming will overwrite.
            </p>
          )}
        </Card>
      </Motion>
    </div>
  );
}
