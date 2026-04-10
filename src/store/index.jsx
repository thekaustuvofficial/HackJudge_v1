import { useState, useEffect, createContext, useContext } from 'react';

const SK = 'hj_v2';
const Ctx = createContext(null);
export const GRADE_MAP = { 'A+':10, A:9, 'B+':8, B:7, 'C+':6, C:5, D:3, F:0 };

const uid = () => Math.random().toString(36).slice(2, 9);

function load() {
  try { return JSON.parse(localStorage.getItem(SK)) || { events:{}, user:null }; }
  catch { return { events:{}, user:null }; }
}

function reduce(state, { type, p }) {
  const evId = state.user?.eventId;
  const mutEv = fn => {
    const e = JSON.parse(JSON.stringify(state.events[evId]));
    fn(e);
    return { ...state, events: { ...state.events, [evId]: e } };
  };

  switch (type) {
    case 'SET_USER':   return { ...state, user: p };
    case 'LOGOUT':     return { ...state, user: null };

    case 'CREATE_EVENT': {
      const id = uid();
      return {
        ...state, user: { type:'organizer', eventId:id },
        events: { ...state.events, [id]: {
          id, name:p.name, description:p.description||'',
          orgEmail:p.email, orgPassword:p.password,
          status:'setup',
          parameters:[], tracks:[], judges:[], panels:[], teams:[],
          rounds:{}, roundCount:0, createdAt:Date.now(),
        }},
      };
    }

    case 'ADD_PARAM':  return mutEv(e => { e.parameters.push({ ...p, id:uid() }); });
    case 'DEL_PARAM':  return mutEv(e => { e.parameters = e.parameters.filter(x=>x.id!==p); });
    case 'ADD_TRACK':  return mutEv(e => { e.tracks.push({ id:uid(), name:p }); });
    case 'DEL_TRACK':  return mutEv(e => { e.tracks = e.tracks.filter(x=>x.id!==p); });
    case 'ADD_JUDGE':  return mutEv(e => { e.judges.push({ ...p, id:uid() }); });
    case 'DEL_JUDGE':  return mutEv(e => {
      e.judges = e.judges.filter(x=>x.id!==p);
      e.panels.forEach(pan => { pan.judgeIds = pan.judgeIds.filter(j=>j!==p); });
    });
    case 'ADD_PANEL':  return mutEv(e => { e.panels.push({ ...p, id:uid(), judgeIds:[] }); });
    case 'TOGGLE_PANEL_JUDGE': return mutEv(e => {
      const pan = e.panels.find(x=>x.id===p.panelId);
      if (!pan) return;
      if (pan.judgeIds.includes(p.judgeId)) pan.judgeIds = pan.judgeIds.filter(j=>j!==p.judgeId);
      else pan.judgeIds.push(p.judgeId);
    });
    case 'ADD_TEAM':   return mutEv(e => { e.teams.push({ ...p, id:uid() }); });
    case 'ADD_TEAMS':  return mutEv(e => { p.forEach(t => e.teams.push({ ...t, id:uid() })); });
    case 'DEL_TEAM':   return mutEv(e => { e.teams = e.teams.filter(x=>x.id!==p); });

    case 'START_ROUND': return mutEv(e => {
      const num = e.roundCount + 1;
      const rid = uid();
      const prev = Object.values(e.rounds).sort((a,b)=>a.number-b.number);
      const last = prev[prev.length-1];
      const activeTeamIds = last?.shortlistedTeamIds ?? e.teams.map(t=>t.id);
      e.rounds[rid] = { id:rid, number:num, status:'active', activeTeamIds, scores:{}, shortlistedTeamIds:null };
      e.roundCount = num; e.status = 'active';
    });

    case 'LOCK_ROUND': return mutEv(e => { e.rounds[p].status = 'locked'; });

    case 'SAVE_SCORE': return mutEv(e => {
      const r = e.rounds[p.roundId];
      if (!r.scores[p.judgeId]) r.scores[p.judgeId] = {};
      if (!r.scores[p.judgeId][p.teamId]) r.scores[p.judgeId][p.teamId] = {};
      r.scores[p.judgeId][p.teamId][p.paramId] = p.value;
    });

    case 'SET_SHORTLIST': return mutEv(e => {
      e.rounds[p.roundId].shortlistedTeamIds = p.teamIds;
      if (e.rounds[p.roundId].status === 'active') e.rounds[p.roundId].status = 'locked';
    });

    default: return state;
  }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  useEffect(() => { localStorage.setItem(SK, JSON.stringify(state)); }, [state]);
  const dispatch = a => setState(s => reduce(s, a));
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useStore() { return useContext(Ctx); }
export function useEvent() { const { state } = useStore(); return state.events[state.user?.eventId]; }

export function getAvg(ev, roundId, teamId) {
  const r = ev.rounds[roundId]; if (!r) return 0;
  const judges = Object.keys(r.scores||{});
  if (!judges.length) return 0;
  let total=0, count=0;
  judges.forEach(jid => {
    const s = r.scores[jid]?.[teamId]; if (!s) return;
    ev.parameters.forEach(p => {
      if (p.type==='text') return;
      if (s[p.id]===undefined) return;
      total += p.type==='grade' ? (GRADE_MAP[s[p.id]]??0) : Number(s[p.id]);
      count++;
    });
  });
  return count ? +(total/count).toFixed(1) : 0;
}

export function getJudgeTotal(ev, roundId, judgeId, teamId) {
  const r = ev.rounds[roundId]; if (!r) return 0;
  const s = r.scores[judgeId]?.[teamId]; if (!s) return 0;
  return +ev.parameters.reduce((sum, p) => {
    if (p.type==='text' || s[p.id]===undefined) return sum;
    return sum + (p.type==='grade' ? (GRADE_MAP[s[p.id]]??0) : Number(s[p.id]));
  }, 0).toFixed(1);
}

export function sortedRounds(ev) {
  return Object.values(ev.rounds).sort((a,b)=>a.number-b.number);
}

export function activeRound(ev) {
  const rounds = sortedRounds(ev);
  return rounds.find(r=>r.status==='active') || rounds[rounds.length-1] || null;
}
