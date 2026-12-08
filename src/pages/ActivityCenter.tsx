import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  CheckCircle2,
  Edit3,
  FileText,
  Flag,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStudents } from '../context/StudentContext';
import { ActivityEventType } from '../types/student';

const EVENT_TYPES: ('All' | ActivityEventType)[] = [
  'All',
  'Student Created',
  'Updated',
  'Status Changed',
  'Achievement Earned',
  'Watchlist Updated',
  'Note Added',
  'Deleted',
];

export const ActivityCenter: React.FC = () => {
  const { activities, clearActivityLog } = useStudents();
  const navigate = useNavigate();

  const [typeFilter, setTypeFilter] = useState<'All' | ActivityEventType>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((ev) => {
      if (typeFilter !== 'All' && ev.type !== typeFilter) return false;
      if (q) {
        const hay = `${ev.title} ${ev.description} ${ev.studentName ?? ''} ${ev.actor}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activities, search, typeFilter]);

  const getEventIcon = (type: ActivityEventType) => {
    switch (type) {
      case 'Student Created':
        return <UserPlus className="h-4 w-4 text-emerald-500" />;
      case 'Updated':
        return <Edit3 className="h-4 w-4 text-cyan-500" />;
      case 'Deleted':
        return <Trash2 className="h-4 w-4 text-rose-500" />;
      case 'Status Changed':
        return <CheckCircle2 className="h-4 w-4 text-violet-500" />;
      case 'Achievement Earned':
        return <Award className="h-4 w-4 text-amber-500" />;
      case 'Watchlist Updated':
        return <Flag className="h-4 w-4 text-amber-500" />;
      case 'Note Added':
        return <FileText className="h-4 w-4 text-cyan-500" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-5xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-600 dark:text-cyan-400">
            Audit & Event Stream
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
            Activity Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {filtered.length} recorded platform event{filtered.length === 1 ? '' : 's'}
          </p>
        </div>

        {activities.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearActivityLog();
              toast.info('Activity log cleared.');
            }}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-rose-500 flex items-center gap-2 self-start sm:self-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Log</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="aurora-panel rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by student name, action, or actor..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {EVENT_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === type
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Timeline */}
      <div className="aurora-panel rounded-2xl p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <Activity className="h-8 w-8 text-slate-400 mx-auto mb-3" />
            <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No activity events found
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Actions such as student registrations, status changes, and notes appear here automatically.
            </p>
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200 dark:before:bg-white/10">
            {filtered.map((ev, idx) => (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.18, delay: Math.min(idx * 0.03, 0.25) }}
                className="relative"
              >
                <div className="absolute -left-6 top-0.5 h-6 w-6 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11172D] flex items-center justify-center">
                  {getEventIcon(ev.type)}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-5 border-b border-slate-200/70 dark:border-white/10 last:border-0 last:pb-0">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-violet-600 dark:text-cyan-400">
                        {ev.type}
                      </span>
                      <span>·</span>
                      <span>{ev.actor}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {ev.description}
                    </p>
                    {ev.studentId && ev.type !== 'Deleted' && (
                      <button
                        type="button"
                        onClick={() => navigate(`/students/${ev.studentId}`)}
                        className="mt-2 text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline"
                      >
                        View {ev.studentName ?? 'Student'} Profile →
                      </button>
                    )}
                  </div>
                  <div className="text-xs font-mono text-slate-400 shrink-0 tabular-nums">
                    {new Date(ev.timestamp).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
