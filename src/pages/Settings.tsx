import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Database,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useStudents } from '../context/StudentContext';
import { useTheme } from '../context/ThemeContext';
import { exportToJSON } from '../utils/calculations';

export const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const {
    students,
    activities,
    settings,
    widgets,
    updateSettings,
    toggleWidgetVisibility,
    resetWidgets,
    resetDemoData,
    clearAllData,
  } = useStudents();

  const [instName, setInstName] = useState(settings.institutionName);
  const [term, setTerm] = useState(settings.academicTerm);
  const [attThresh, setAttThresh] = useState(settings.attendanceThreshold);
  const [gpaThresh, setGpaThresh] = useState(settings.gpaWatchlistThreshold);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      institutionName: instName.trim() || 'Aurelia Institute of Technology',
      academicTerm: term.trim() || 'Fall Semester 2026',
      attendanceThreshold: Number(attThresh),
      gpaWatchlistThreshold: Number(gpaThresh),
    });
    toast.success('Platform settings saved to LocalStorage.');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div>
        <p className="text-xs font-medium text-violet-600 dark:text-cyan-400">
          Workspace Configuration
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
          Settings & Preferences
        </h1>
      </div>

      {/* Theme Mode Selector */}
      <section className="aurora-panel rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Aurora Theme System
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select your preferred workspace atmosphere. Stored persistently in LocalStorage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              setTheme('dark');
              toast.info('Switched to Aurora Dark.');
            }}
            className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
              theme === 'dark'
                ? 'border-violet-500 bg-violet-500/12'
                : 'border-slate-200 dark:border-white/10 hover:border-violet-500/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#0B1020] border border-white/15 flex items-center justify-center text-cyan-400">
                <Moon className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Aurora Dark
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Deep Space #0B1020 with Electric Violet & Cyan
                </div>
              </div>
            </div>
            {theme === 'dark' && <Check className="h-4 w-4 text-violet-500" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setTheme('light');
              toast.info('Switched to Aurora Light.');
            }}
            className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
              theme === 'light'
                ? 'border-violet-500 bg-violet-500/10'
                : 'border-slate-200 dark:border-white/10 hover:border-violet-500/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#F6F7FB] border border-slate-300 flex items-center justify-center text-amber-500">
                <Sun className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Aurora Light
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Crisp daylight slate canvas with soft glass panels
                </div>
              </div>
            </div>
            {theme === 'light' && <Check className="h-4 w-4 text-violet-500" />}
          </button>
        </div>
      </section>

      {/* Institution & Watchlist Thresholds */}
      <section className="aurora-panel rounded-2xl p-6">
        <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white mb-4">
          Institution & Watchlist Thresholds
        </h2>
        <form onSubmit={handleSaveGeneral} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Institution Name
            </label>
            <input
              type="text"
              value={instName}
              onChange={(e) => setInstName(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Active Academic Term
            </label>
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Attendance Alert Threshold (%)
            </label>
            <input
              type="number"
              min={50}
              max={99}
              value={attThresh}
              onChange={(e) => setAttThresh(Number(e.target.value))}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              GPA Watchlist Threshold
            </label>
            <input
              type="number"
              step="0.1"
              min={1.0}
              max={3.9}
              value={gpaThresh}
              onChange={(e) => setGpaThresh(Number(e.target.value))}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-sm font-mono"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.compactTables}
                onChange={(e) => updateSettings({ compactTables: e.target.checked })}
                className="h-4 w-4 accent-violet-600 rounded"
              />
              <span>Compact Directory Table Density</span>
            </label>

            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold"
            >
              Save Settings
            </button>
          </div>
        </form>
      </section>

      {/* Dashboard Widget Visibility */}
      <section className="aurora-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Dashboard Personalization
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose which analytical modules render on your Dashboard home screen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetWidgets();
              toast.info('Dashboard widgets reset to defaults.');
            }}
            className="text-xs text-violet-600 dark:text-cyan-400 hover:underline"
          >
            Reset Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {widgets.map((w) => (
            <label
              key={w.id}
              className="flex items-start gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-white/10 cursor-pointer hover:border-violet-500/35"
            >
              <input
                type="checkbox"
                checked={w.visible}
                onChange={() => toggleWidgetVisibility(w.id)}
                className="mt-0.5 h-4 w-4 accent-violet-600 rounded"
              />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {w.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {w.description}
                </div>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Data Persistence & Backup */}
      <section className="aurora-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-cyan-500" />
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            LocalStorage Persistence & Data Controls
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Currently storing {students.length} student records and {activities.length} timeline events in browser LocalStorage.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              exportToJSON({ students, activities, settings }, 'edutrack-full-backup.json');
              toast.success('Full LocalStorage backup downloaded.');
            }}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-xs font-medium flex items-center gap-2"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Full Backup (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              toast.success('Restored realistic university demo dataset.');
            }}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-xs font-medium flex items-center gap-2 hover:border-cyan-500/40"
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-500" />
            <span>Restore Demo Dataset</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="h-10 px-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All Records</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                  toast.warning('All student records cleared.');
                }}
                className="h-10 px-4 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm Erase Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/15 text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
};
