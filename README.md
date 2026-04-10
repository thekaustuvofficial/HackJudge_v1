# HackJudge v2

Digital hackathon judging and shortlisting platform.

## Stack
- React 18 + Vite
- Tailwind CSS v4
- Lucide React (icons)
- localStorage (no backend needed for PoC)

## Get started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build for production

```bash
npm run build
# deploy dist/ folder to Vercel, Netlify, or any static host
```

## Deploy to Vercel (one command)

```bash
npx vercel --prod
```

## Project structure

```
src/
  store/        Central state + selectors
  hooks/        useTheme
  components/   ui.jsx (primitives), Topbar.jsx
  pages/
    Landing.jsx
    JudgeDashboard.jsx
    organizer/
      index.jsx       Dashboard shell + tab routing
      SetupTab.jsx    Parameters, Tracks, Judges, Panels, Teams
      OtherTabs.jsx   Rounds, Results, Shortlist
```

## Demo flow

1. Open app → "Host a Hackathon" → create event
2. Setup tab: add parameters (e.g. Innovation slider 0–10), add judges, add teams
3. Rounds tab: Start Round 1
4. Open a new incognito window → "Judge Login" → score teams
5. Results tab: see live scoreboard
6. Shortlist tab: pick Top N / cutoff / manual → confirm
7. Start Round 2 — only shortlisted teams are active

## Light/Dark
Toggle in the top-right corner of every screen. Preference persists across sessions.
