import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  FileSpreadsheet,
  GitCompare,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useStudents } from '../../context/StudentContext';
import { CommandPalette } from './CommandPalette';
import { NotificationCenter } from './NotificationCenter';

interface AppShellProps {
  children: React.ReactNode;
  onOpenCompare: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/register', label: 'Registration', icon: UserPlus },
  { to: '/students', label: 'Directory', icon: Users },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/activity', label: 'Activity Center', icon: Activity },
  { to: '/reports', label: 'Reports', icon: FileSpreadsheet },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Executive Overview',
  '/register': 'Smart Student Registration',
  '/students': 'Student Directory',
  '/analytics': 'Cohort Analytics & AI Insights',
  '/activity': 'Activity Center',
  '/reports': 'Reports & Exports',
  '/settings': 'Platform Settings',
};

export const AppShell: React.FC<AppShellProps> = ({ children, onOpenCompare }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { settings, students } = useStudents();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const currentBreadcrumb = location.pathname.startsWith('/students/')
    ? 'Student Profile'
    : ROUTE_TITLES[location.pathname] ?? 'Workspace';

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between px-4 py-5">
      <div>
        {/* Brand Wordmark */}
        <div className="flex items-center justify-between px-2 mb-7">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-600 via-purple-700 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-violet-600/20">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                EduTrack Pro AI
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                {settings.institutionName}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary Navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-violet-600/12 dark:bg-violet-500/18 text-violet-700 dark:text-white border border-violet-500/25'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-white/[0.04] border border-transparent'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Secondary Tool: Compare Students */}
        <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-white/10">
          <button
            type="button"
            onClick={onOpenCompare}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-white/[0.05] transition-colors border border-slate-200/80 dark:border-white/10"
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <GitCompare className="h-4 w-4 text-cyan-500 shrink-0" />
              <span>Compare Students</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400">2x</span>
          </button>
        </div>
      </div>

      {/* Sidebar Bottom Summary */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-2.5">
        <div className="px-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {settings.academicTerm}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-slate-700 dark:text-slate-200">
            <span>Enrolled Cohort</span>
            <span className="font-mono font-semibold tabular-nums">{students.length}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/[0.04] transition-colors text-left"
        >
          ← Product Landing Page
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7FB] dark:bg-[#0B1020] text-slate-900 dark:text-[#E5E7EB] relative overflow-x-clip">
      {/* Subtle Ambient Aurora Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full bg-violet-600/10 dark:bg-violet-600/18 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 h-[420px] w-[420px] rounded-full bg-cyan-500/10 dark:bg-cyan-500/12 blur-[120px]" />
        <div className="absolute -bottom-36 left-1/3 h-[380px] w-[380px] rounded-full bg-emerald-400/5 dark:bg-emerald-400/10 blur-[120px]" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#0E1428]/80 backdrop-blur-xl sticky top-0 h-screen z-20">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-64 h-full bg-white dark:bg-[#0E1428] border-r border-slate-200 dark:border-white/10"
            >
              {SidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#0B1020]/75 backdrop-blur-xl flex items-center justify-between gap-4">
          {/* Left: Mobile menu + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden h-10 w-10 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
                EduTrack Pro AI
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-600">/</span>
              <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
                {currentBreadcrumb}
              </span>
            </div>
          </div>

          {/* Right: Command Search, Theme, Notifications, Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:border-violet-500/40 text-slate-500 dark:text-slate-400 flex items-center gap-2.5 text-xs transition-colors"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline whitespace-nowrap">Search or jump...</span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Aurora theme"
              className="h-10 w-10 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-violet-500/40 hover:text-violet-600 dark:hover:text-white transition-colors"
              title={`Switch to ${theme === 'dark' ? 'Aurora Light' : 'Aurora Dark'}`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-violet-600" />}
            </button>

            <NotificationCenter />

            <button
              type="button"
              onClick={() => navigate('/register')}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm shadow-violet-600/25 transition-all whitespace-nowrap shrink-0"
            >
              <UserPlus className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Register Student</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onOpenCompare={onOpenCompare}
      />
    </div>
  );
};
