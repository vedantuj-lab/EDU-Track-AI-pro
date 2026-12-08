import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Moon,
  Search,
  Settings,
  Sun,
  UserPlus,
  Users,
  ArrowRight,
  GitCompare,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudents } from '../../context/StudentContext';
import { useTheme } from '../../context/ThemeContext';
import { exportStudentsToCSV } from '../../utils/calculations';
import { Avatar } from '../ui/Avatar';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenCompare: () => void;
}

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Quick Actions' | 'Students';
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onOpenCompare,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  const { students } = useStudents();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        label: 'Dashboard Overview',
        subtitle: 'KPIs, performance trends, and AI insights',
        icon: <LayoutDashboard className="h-4 w-4 text-violet-500" />,
        onSelect: () => navigate('/dashboard'),
      },
      {
        id: 'nav-landing',
        group: 'Navigation',
        label: 'Product Landing Page',
        subtitle: 'Aurora Infinity showcase and institutional overview',
        icon: <LayoutDashboard className="h-4 w-4 text-cyan-500" />,
        onSelect: () => navigate('/'),
      },
      {
        id: 'nav-register',
        group: 'Navigation',
        label: 'Smart Student Registration',
        subtitle: 'Enroll a new student with validation',
        icon: <UserPlus className="h-4 w-4 text-cyan-500" />,
        onSelect: () => navigate('/register'),
      },
      {
        id: 'nav-directory',
        group: 'Navigation',
        label: 'Student Directory',
        subtitle: 'Search, filter, bulk actions, and rankings',
        icon: <Users className="h-4 w-4 text-emerald-500" />,
        onSelect: () => navigate('/students'),
      },
      {
        id: 'nav-analytics',
        group: 'Navigation',
        label: 'Cohort Analytics',
        subtitle: 'Department, GPA, attendance, and skills charts',
        icon: <BarChart3 className="h-4 w-4 text-violet-500" />,
        onSelect: () => navigate('/analytics'),
      },
      {
        id: 'nav-activity',
        group: 'Navigation',
        label: 'Activity Center',
        subtitle: 'Animated audit timeline of all platform events',
        icon: <Activity className="h-4 w-4 text-cyan-500" />,
        onSelect: () => navigate('/activity'),
      },
      {
        id: 'nav-reports',
        group: 'Navigation',
        label: 'Reports Center',
        subtitle: 'Generate CSV, JSON, and PDF-ready reports',
        icon: <FileSpreadsheet className="h-4 w-4 text-emerald-500" />,
        onSelect: () => navigate('/reports'),
      },
      {
        id: 'nav-settings',
        group: 'Navigation',
        label: 'Platform Settings',
        subtitle: 'Theme, widget personalization, and thresholds',
        icon: <Settings className="h-4 w-4 text-slate-400" />,
        onSelect: () => navigate('/settings'),
      },
    ];

    const actionItems: CommandItem[] = [
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: `Switch to ${theme === 'dark' ? 'Aurora Light' : 'Aurora Dark'} Theme`,
        subtitle: 'Updates workspace appearance immediately',
        icon: theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-violet-500" />,
        onSelect: () => toggleTheme(),
      },
      {
        id: 'act-compare',
        group: 'Quick Actions',
        label: 'Compare Two Students Side-by-Side',
        subtitle: 'Open comparative radar and academic metrics view',
        icon: <GitCompare className="h-4 w-4 text-cyan-500" />,
        onSelect: () => onOpenCompare(),
      },
      {
        id: 'act-export',
        group: 'Quick Actions',
        label: 'Export All Students as CSV',
        subtitle: `${students.length} records ready for spreadsheet export`,
        icon: <Download className="h-4 w-4 text-emerald-500" />,
        onSelect: () => exportStudentsToCSV(students),
      },
    ];

    const studentItems: CommandItem[] = students.map((s) => ({
      id: `stu-${s.id}`,
      group: 'Students',
      label: s.fullName,
      subtitle: `${s.studentId} · ${s.department} · GPA ${s.gpa.toFixed(2)}`,
      icon: <Avatar src={s.avatarUrl} name={s.fullName} size="sm" />,
      onSelect: () => navigate(`/students/${s.id}`),
    }));

    const q = query.trim().toLowerCase();
    const combined = [...navItems, ...actionItems, ...studentItems];
    if (!q) return [...navItems.slice(0, 4), ...actionItems, ...studentItems.slice(0, 5)];
    return combined.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q))
    );
  }, [navigate, onOpenCompare, query, students, theme, toggleTheme]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items, onClose, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11172D] shadow-2xl overflow-hidden"
            role="dialog"
            aria-label="Quick Command Palette"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-white/10">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search students, pages, or commands..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/15 rounded">
                ESC
              </kbd>
            </div>

            <div className="max-h-[380px] overflow-y-auto p-2">
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching commands or student records found.
                </div>
              ) : (
                items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        item.onSelect();
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                        isActive
                          ? 'bg-violet-600/10 dark:bg-violet-500/20 text-slate-900 dark:text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0 flex items-center justify-center">{item.icon}</div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{item.label}</div>
                          {item.subtitle && (
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-medium text-slate-400">{item.group}</span>
                        {isActive && <ArrowRight className="h-3.5 w-3.5 text-violet-500" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-200 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/[0.02]">
              <span>Use ↑↓ arrows to navigate · Enter to execute</span>
              <span className="font-mono">⌘K / Ctrl+K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
