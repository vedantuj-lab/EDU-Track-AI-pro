import React, { useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AppShell } from './components/layout/AppShell';
import { StudentCompareModal } from './components/modals/StudentCompareModal';
import { StudentProvider } from './context/StudentContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ActivityCenter } from './pages/ActivityCenter';
import { Analytics } from './pages/Analytics';
import { Dashboard } from './pages/Dashboard';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { StudentDirectory } from './pages/StudentDirectory';
import { StudentProfile } from './pages/StudentProfile';
import { StudentRegistration } from './pages/StudentRegistration';

const WorkspaceLayout: React.FC<{ onOpenCompare: () => void }> = ({ onOpenCompare }) => (
  <AppShell onOpenCompare={onOpenCompare}>
    <Outlet />
  </AppShell>
);

const AppRoutes: React.FC = () => {
  const { theme } = useTheme();
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparePair, setComparePair] = useState<[string, string] | null>(null);

  const openCompareModal = (idA?: string, idB?: string) => {
    if (idA && idB) {
      setComparePair([idA, idB]);
    } else if (idA) {
      setComparePair([idA, '']);
    } else {
      setComparePair(null);
    }
    setCompareOpen(true);
  };

  return (
    <>
      <Routes>
        {/* Public Marketing & Auth Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Authenticated / Workspace Application Routes */}
        <Route element={<WorkspaceLayout onOpenCompare={() => openCompareModal()} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/register" element={<StudentRegistration />} />
          <Route
            path="/students"
            element={
              <StudentDirectory
                onCompareStudents={(a, b) => openCompareModal(a, b)}
              />
            }
          />
          <Route
            path="/students/:id"
            element={
              <StudentProfile onCompareWith={(id) => openCompareModal(id)} />
            }
          />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/activity" element={<ActivityCenter />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <StudentCompareModal
        open={compareOpen}
        initialIds={comparePair}
        onClose={() => setCompareOpen(false)}
      />

      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme={theme === 'dark' ? 'dark' : 'light'}
      />
    </>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <StudentProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </StudentProvider>
    </ThemeProvider>
  );
}
