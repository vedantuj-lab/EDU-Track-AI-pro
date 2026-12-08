import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { Avatar } from '../components/ui/Avatar';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { useStudents } from '../context/StudentContext';
import { useTheme } from '../context/ThemeContext';
import { UPCOMING_ACTIVITIES } from '../data/seedData';
import {
  calculatePlacementReadiness,
  generateAIInsights,
} from '../utils/calculations';

export const Dashboard: React.FC = () => {
  const {
    students,
    rankedStudents,
    settings,
    widgets,
    toggleWidgetVisibility,
    resetWidgets,
  } = useStudents();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [chartView, setChartView] = useState<'academic' | 'engagement'>('academic');

  const isVisible = (id: string) => widgets.find((w) => w.id === id)?.visible ?? true;

  const kpis = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === 'Active').length;
    const now = Date.now();
    const newRegs = students.filter(
      (s) => (now - new Date(s.registeredAt).getTime()) / (1000 * 60 * 60 * 24) <= 30
    ).length;
    const avgAttendance =
      total > 0 ? students.reduce((acc, s) => acc + s.attendance, 0) / total : 0;
    const avgGpa = total > 0 ? students.reduce((acc, s) => acc + s.gpa, 0) / total : 0;
    const readiness = calculatePlacementReadiness(students);

    return { total, active, newRegs, avgAttendance, avgGpa, readiness };
  }, [students]);

  const performanceTrend = useMemo(() => {
    const periods = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return periods.map((period) => {
      let attSum = 0;
      let gpaSum = 0;
      let assignSum = 0;
      let projSum = 0;
      let count = 0;
      students.forEach((s) => {
        const pt = s.performanceHistory.find((p) => p.period === period);
        if (pt) {
          attSum += pt.attendance;
          gpaSum += (pt.gpa / 4.0) * 100;
          assignSum += pt.assignmentCompletion;
          projSum += pt.projectParticipation;
          count += 1;
        }
      });
      return {
        period,
        attendance: count ? Math.round(attSum / count) : 0,
        gpaIndex: count ? Math.round(gpaSum / count) : 0,
        assignments: count ? Math.round(assignSum / count) : 0,
        projects: count ? Math.round(projSum / count) : 0,
      };
    });
  }, [students]);

  const aiInsights = useMemo(
    () =>
      generateAIInsights(
        students,
        settings.attendanceThreshold,
        settings.gpaWatchlistThreshold
      ),
    [students, settings.attendanceThreshold, settings.gpaWatchlistThreshold]
  );

  const recentRegistrations = useMemo(
    () =>
      [...students]
        .sort(
          (a, b) =>
            new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()
        )
        .slice(0, 5),
    [students]
  );

  const topRanked = useMemo(() => rankedStudents.slice(0, 5), [rankedStudents]);

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Hero Header & Widget Personalization Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-600 dark:text-cyan-400 tracking-wide">
            {settings.institutionName} · {settings.academicTerm}
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white mt-1">
            Academic Intelligence Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setCustomizeOpen((v) => !v)}
            className={`h-10 px-4 rounded-xl border text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
              customizeOpen
                ? 'border-violet-500/50 bg-violet-500/10 text-violet-700 dark:text-violet-300'
                : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:border-violet-500/30'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Customize Widgets</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/students')}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:border-cyan-500/40 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>Open Directory</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Personalization Drawer */}
      <AnimatePresence>
        {customizeOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="aurora-panel rounded-2xl p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Dashboard Personalization
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toggle workspace modules on or off. Preferences are saved automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={resetWidgets}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-violet-500 flex items-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Layout</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {widgets.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleWidgetVisibility(w.id)}
                  className={`flex items-start justify-between gap-3 p-3 rounded-xl border text-left transition-colors ${
                    w.visible
                      ? 'border-violet-500/35 bg-violet-500/[0.06] text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-white/10 opacity-65 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">{w.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {w.description}
                    </div>
                  </div>
                  {w.visible ? (
                    <Eye className="h-4 w-4 text-violet-500 shrink-0 mt-0.5" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI Strip */}
      {isVisible('kpis') && (
        <section aria-label="Key Performance Indicators" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            {
              label: 'Total Students',
              value: kpis.total,
              decimals: 0,
              suffix: '',
              meta: 'Tracked records',
              icon: Users,
              accent: 'text-violet-500',
            },
            {
              label: 'Active Students',
              value: kpis.active,
              decimals: 0,
              suffix: '',
              meta: `${kpis.total ? Math.round((kpis.active / kpis.total) * 100) : 0}% of cohort`,
              icon: UserCheck,
              accent: 'text-emerald-500',
            },
            {
              label: 'New Registrations',
              value: kpis.newRegs,
              decimals: 0,
              suffix: '',
              meta: 'Last 30 days',
              icon: UserPlus,
              accent: 'text-cyan-500',
            },
            {
              label: 'Average Attendance',
              value: kpis.avgAttendance,
              decimals: 1,
              suffix: '%',
              meta: `Target ≥ ${settings.attendanceThreshold}%`,
              icon: CheckCircle2,
              accent: 'text-emerald-500',
            },
            {
              label: 'Average GPA',
              value: kpis.avgGpa,
              decimals: 2,
              suffix: '',
              meta: '4.00 scale',
              icon: GraduationCap,
              accent: 'text-violet-500',
            },
            {
              label: 'Placement Readiness',
              value: kpis.readiness,
              decimals: 0,
              suffix: '%',
              meta: 'Skills + projects index',
              icon: TrendingUp,
              accent: 'text-cyan-500',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.16 }}
                className="aurora-panel rounded-2xl p-4 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {card.label}
                  </span>
                  <Icon className={`h-4 w-4 ${card.accent} shrink-0`} />
                </div>
                <div className="mt-3 text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
                  <AnimatedCounter
                    value={card.value}
                    decimals={card.decimals}
                    suffix={card.suffix}
                  />
                </div>
                <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {card.meta}
                </div>
              </motion.div>
            );
          })}
        </section>
      )}

      {/* Performance Overview + AI Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {isVisible('performanceOverview') && (
          <section
            className={`${
              isVisible('aiInsights') ? 'xl:col-span-7' : 'xl:col-span-12'
            } aurora-panel rounded-2xl p-5 sm:p-6 flex flex-col`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Cohort Performance Overview
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  6-month trajectory across enrolled scholars
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setChartView('academic')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    chartView === 'academic'
                      ? 'bg-white dark:bg-violet-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Attendance & GPA
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('engagement')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    chartView === 'engagement'
                      ? 'bg-white dark:bg-violet-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Assignments & Projects
                </button>
              </div>
            </div>

            <div className="h-[290px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradPrimary" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradSecondary" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="period" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis domain={[60, 100]} stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#11172D' : '#FFFFFF',
                      borderColor: theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  {chartView === 'academic' ? (
                    <>
                      <Area
                        type="monotone"
                        dataKey="attendance"
                        name="Attendance (%)"
                        stroke="#06B6D4"
                        strokeWidth={2.2}
                        fill="url(#gradSecondary)"
                      />
                      <Area
                        type="monotone"
                        dataKey="gpaIndex"
                        name="GPA Index (/100)"
                        stroke="#7C3AED"
                        strokeWidth={2.2}
                        fill="url(#gradPrimary)"
                      />
                    </>
                  ) : (
                    <>
                      <Area
                        type="monotone"
                        dataKey="assignments"
                        name="Assignments (%)"
                        stroke="#34D399"
                        strokeWidth={2.2}
                        fill="url(#gradSecondary)"
                      />
                      <Area
                        type="monotone"
                        dataKey="projects"
                        name="Projects (%)"
                        stroke="#7C3AED"
                        strokeWidth={2.2}
                        fill="url(#gradPrimary)"
                      />
                    </>
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {isVisible('aiInsights') && (
          <section
            className={`${
              isVisible('performanceOverview') ? 'xl:col-span-5' : 'xl:col-span-12'
            } aurora-panel aurora-gradient-border rounded-2xl p-5 sm:p-6 flex flex-col`}
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-500 dark:text-cyan-400" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  AI Insights Engine
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
              >
                Full Report
              </button>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-1">
              {aiInsights.slice(0, 4).map((insight) => {
                const severityColor =
                  insight.severity === 'critical'
                    ? 'text-rose-600 dark:text-rose-400'
                    : insight.severity === 'warning'
                    ? 'text-amber-600 dark:text-amber-400'
                    : insight.severity === 'positive'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-cyan-600 dark:text-cyan-400';

                return (
                  <div
                    key={insight.id}
                    className="p-3.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.025] hover:border-violet-500/35 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-semibold ${severityColor}`}>
                        {insight.category}
                      </span>
                      <span className="text-xs font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {insight.metricValue} · {insight.metricLabel}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      {insight.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {insight.summary}
                    </p>
                    {insight.actionRoute && (
                      <button
                        type="button"
                        onClick={() => navigate(insight.actionRoute!)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline"
                      >
                        <span>{insight.actionLabel}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Bottom Grid: Top Ranked Scholars, Recent Registrations, Upcoming Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isVisible('studentHighlights') && (
          <section className="aurora-panel rounded-2xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-violet-500" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Smart Ranking Highlights
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="text-xs font-medium text-slate-500 hover:text-violet-500"
              >
                Leaderboard
              </button>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-white/10">
              {topRanked.map(({ student, rank, productivityScore, achievements }) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => navigate(`/students/${student.id}`)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/60 dark:hover:bg-white/[0.03] px-2 -mx-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-xs font-mono font-semibold text-slate-400 tabular-nums">
                      0{rank}
                    </span>
                    <Avatar src={student.avatarUrl} name={student.fullName} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {student.fullName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {student.department} · {achievements.length} badges
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {productivityScore}%
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                      GPA {student.gpa.toFixed(2)}
                    </div>
                  </div>
                </button>
              ))}
              {topRanked.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500">
                  No student records yet.
                </div>
              )}
            </div>
          </section>
        )}

        {isVisible('recentRegistrations') && (
          <section className="aurora-panel rounded-2xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-cyan-500" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Recent Registrations
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline"
              >
                + Enroll
              </button>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-white/10">
              {recentRegistrations.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => navigate(`/students/${s.id}`)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/60 dark:hover:bg-white/[0.03] px-2 -mx-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={s.avatarUrl} name={s.fullName} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {s.fullName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono">{s.studentId}</span> · {s.course}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusIndicator status={s.status} />
                  </div>
                </button>
              ))}
              {recentRegistrations.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500">
                  Register a student to see recent intake.
                </div>
              )}
            </div>
          </section>
        )}

        {isVisible('upcomingActivities') && (
          <section className="aurora-panel rounded-2xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-500" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Upcoming Activities
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/activity')}
                className="text-xs font-medium text-slate-500 hover:text-violet-500"
              >
                Activity Log
              </button>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-white/10">
              {UPCOMING_ACTIVITIES.map((act) => (
                <div key={act.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {act.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {act.department} · {act.type}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-medium text-slate-700 dark:text-slate-200">
                      {act.date}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {act.time} · {act.participants} seats
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </motion.div>
  );
};
