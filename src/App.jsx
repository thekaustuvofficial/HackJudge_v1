import { StoreProvider, useStore } from './store/index.jsx';
import { ThemeProvider } from './hooks/useTheme.jsx';
import { ToastContainer } from './components/ui';
import Landing from './pages/Landing';
import OrganizerDashboard from './pages/organizer/index.jsx';
import JudgeDashboard from './pages/JudgeDashboard';

function Router() {
  const { state } = useStore();
  const u = state.user;
  if (!u) return <Landing />;
  if (u.type === 'organizer') return <OrganizerDashboard />;
  if (u.type === 'judge') return <JudgeDashboard />;
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <Router />
        <ToastContainer />
      </StoreProvider>
    </ThemeProvider>
  );
}
