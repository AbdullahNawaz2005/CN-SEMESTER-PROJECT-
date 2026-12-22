import SessionDetailsPage from './pages/SessionDetailsPage';
import TroubleshootSessionPage from './pages/TroubleshootSessionPage';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import TroubleshootPage from './pages/TroubleshootPage';
import NetworkToolsPage from './pages/NetworkToolsPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * NETHELP Application Router
 *
 * Route structure per master plan Section 5:
 * /                          Landing (public)
 * /app                       Dashboard (guest or signed in)
 * /app/troubleshoot          Problem selection
 * /app/troubleshoot/session/:id  Active question flow (Phase 3)
 * /app/troubleshoot/results/:id  Diagnosis results (Phase 3)
 * /app/tools                 Network Tools (Phase 4)
 * /app/history               Session history (Phase 5)
 * /app/history/:id           Session details (Phase 5)
 * /login                     Sign in (Phase 6)
 * /register                  Registration (Phase 6)
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth routes (outside app layout, no sidebar) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Application routes with shared layout */}
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="troubleshoot" element={<TroubleshootPage />} />
          {/* Phase 3: Active troubleshooting session */}
          <Route path="troubleshoot/session/:id" element={<TroubleshootSessionPage />} />
          <Route path="troubleshoot/results/:id" element={<TroubleshootSessionPage results />} />
          <Route path="tools" element={<NetworkToolsPage />} />
          <Route path="history" element={<HistoryPage />} />
          {/* Phase 5: Session details */}
          <Route path="history/:id" element={<SessionDetailsPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
