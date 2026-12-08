import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Avatar } from '../components/ui/Avatar';
import { useStudents } from '../context/StudentContext';
import { useTheme } from '../context/ThemeContext';
import { DEPARTMENTS_COURSES } from '../data/seedData';
import { Department } from '../types/student';
import { computeStudentRankings, generateAIInsights } from '../utils/calculations';

const PIE_COLORS = ['#7C3AED', '#06B6D4', '#34D399', '#F59E0B'];

export const Analytics: React.FC = () => {
  const { students, settings } = useStudents();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [yearFilter, setYearFilter] = useState<string>('All');

  const pool = useMemo(() => {
    return students.filter((s) => {
      if (deptFilter !== 'All' && s.department !== deptFilter) return false;
      if (yearFilter !== 'All' && String(s.year) !== yearFilter) return false;
      return true;
    });
  }, [deptFilter, students, yearFilter]);

  // 1. Department Distribution
  const departmentData = useMemo(() => {
    const map = new Map<string, { name: string; count: number; avgGpa: number; gpaSum: number }>();
    pool.forEach((s) => {
      const short = s.department.replace(' Engineering', ' Eng').replace(' & ', '/');
      const prev = map.get(s.department) ?? { name: short, count: 0, avgGpa: 0, gpaSum: 0 };
      prev.count += 1;
      prev.gpaSum += s.gpa;
      prev.avgGpa = Number((prev.gpaSum / prev.count).toFixed(2));
      map.set(s.department, prev);
    });
    return Array.from(map.values());
  }, [pool]);

  // 2. GPA Distribution
  const gpaDistribution = useMemo(() => {
    const brackets = [
      { range: '< 2.8', min: 0, max: 2.79, count: 0 },
      { range: '2.8–3.2', min: 2.8, max: 3.19, count: 0 },
      { range: '3.2–3.6', min: 3.2, max: 3.59, count: 0 },
      { range: '3.6–3.85', min: 3.6, max: 3.84, count: 0 },
      { range: '3.85–4.0', min: 3.85, max: 4.01, count: 0 },
    ];
    pool.forEach((s) => {
      const b = brackets.find((br) => s.gpa >= br.min && s.gpa <= br.max);
      if (b) b.count += 1;
    });
    return brackets;
  }, [pool]);

  // 3. Student Growth
  const growthData = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((m, idx) => {
      const enrolledByMonth = pool.filter((s) => {
        const regMonth = new Date(s.registeredAt).getMonth(); // 0-11
        return regMonth <= idx + 6;
      }).length;
      return {
        month: m,
        enrolled: Math.max(enrolledByMonth, Math.round((pool.length * (idx + 5)) / 10)),
        newIntake: idx === 1 ? Math.max(2, Math.round(pool.length * 0.35)) : idx >= 4 ? Math.max(1, Math.round(pool.length * 0.2)) : 1,
      };
    });
  }, [pool]);

  // 4. Attendance Trends
  const attendanceTrends = useMemo(() => {
    const periods = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return periods.map((p) => {
      let sum = 0;
      let count = 0;
      let topSum = 0;
      let topCount = 0;
      pool.forEach((s) => {
        const pt = s.performanceHistory.find((h) => h.period === p);
        if (pt) {
          sum += pt.attendance;
          count += 1;
          if (s.gpa >= 3.7) {
            topSum += pt.attendance;
            topCount += 1;
          }
        }
      });
      return {
        period: p,
        cohortMean: count ? Number((sum / count).toFixed(1)) : 0,
        honorsMean: topCount ? Number((topSum / topCount).toFixed(1)) : 0,
      };
    });
  }, [pool]);

  // 5. Gender Analysis
  const genderData = useMemo(() => {
    const counts = new Map<string, number>();
    pool.forEach((s) => counts.set(s.gender, (counts.get(s.gender) ?? 0) + 1));
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [pool]);

  // 6. Skills Analysis
  const skillsData = useMemo(() => {
    const map = new Map<string, { name: string; count: number; total: number }>();
    pool.forEach((s) => {
      s.skills.forEach((sk) => {
        const prev = map.get(sk.name) ?? { name: sk.name, count: 0, total: 0 };
        prev.count += 1;
        prev.total += sk.level;
        map.set(sk.name, prev);
      });
    });
    return Array.from(map.values())
      .map((v) => ({
        name: v.name,
        avgLevel: Math.round(v.total / v.count),
        students: v.count,
      }))
      .sort((a, b) => b.avgLevel - a.avgLevel)
      .slice(0, 8);
  }, [pool]);

  const insights = useMemo(
    () =>
      generateAIInsights(
        pool,
        settings.attendanceThreshold,
        settings.gpaWatchlistThreshold
      ),
    [pool, settings.attendanceThreshold, settings.gpaWatchlistThreshold]
  );

  const rankings = useMemo(() => computeStudentRankings(pool), [pool]);

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#11172D' : '#FFFFFF',
    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
    borderRadius: '12px',
    fontSize: '12px',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Header & Interactive Cohort Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-600 dark:text-cyan-400">
            Visual Intelligence
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
            Cohort Analytics & AI Insights
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Analyzing {pool.length} student record{pool.length === 1 ? '' : 's'} in real time
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter analytics by department"
            className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-medium"
          >
            <option value="All">All Departments</option>
            {(Object.keys(DEPARTMENTS_COURSES) as Department[]).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter analytics by academic year"
            className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-medium"
          >
            <option value="All">All Years</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>
        </div>
      </div>

      {/* AI Insights Engine Grid */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500 dark:text-cyan-400" />
          <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
            AI Insights Engine
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {insights.map((ins) => (
            <div key={ins.id} className="aurora-panel rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-violet-600 dark:text-cyan-400">
                    {ins.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {ins.metricValue}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-1.5">
                  {ins.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {ins.summary}
                </p>
              </div>
              {ins.actionRoute && (
                <button
                  type="button"
                  onClick={() => navigate(ins.actionRoute!)}
                  className="mt-3 text-left text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline"
                >
                  {ins.actionLabel} →
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Department Distribution */}
        <section className="aurora-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                Department Distribution
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enrolled headcount per faculty
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-violet-500" />
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Students" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 2. GPA Distribution */}
        <section className="aurora-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                GPA Distribution
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cohort distribution across cumulative GPA bands
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-cyan-500" />
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gpaDistribution} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="range" stroke={axisColor} fontSize={11} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Scholars" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 3. Student Growth */}
        <section className="aurora-panel rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Student Enrollment Growth
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cumulative active roster progression across semester intake
            </p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34D399" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#34D399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={11} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="enrolled"
                  name="Total Enrolled"
                  stroke="#34D399"
                  strokeWidth={2.2}
                  fill="url(#growthFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 4. Attendance Trends */}
        <section className="aurora-panel rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Attendance Trends
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cohort mean attendance vs honors cohort (GPA ≥ 3.70)
            </p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attendanceTrends} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="period" stroke={axisColor} fontSize={11} />
                <YAxis domain={[65, 100]} stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="cohortMean" name="Cohort Mean (%)" stroke="#06B6D4" strokeWidth={2.2} />
                <Line type="monotone" dataKey="honorsMean" name="Honors Mean (%)" stroke="#7C3AED" strokeWidth={2.2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 5. Gender Analysis */}
        <section className="aurora-panel rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Gender Demographics
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Proportional representation across filtered students
            </p>
          </div>
          <div className="h-[260px] flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {genderData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 6. Skills Analysis */}
        <section className="aurora-panel rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Top Skills Mastery Analysis
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Average proficiency index across highest-rated cohort competencies
            </p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={skillsData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 28, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke={axisColor} fontSize={11} />
                <YAxis type="category" dataKey="name" stroke={axisColor} fontSize={11} width={110} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="avgLevel" name="Avg Mastery (/100)" fill="#7C3AED" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Smart Ranking Leaderboard */}
      <section className="aurora-panel rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-violet-500" />
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Smart Ranking Leaderboard
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Weighted by GPA, Attendance, Assignments, Activity & Projects
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 text-[11px] text-slate-500">
                <th className="py-2.5 pr-4">Rank</th>
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 pr-4">Department</th>
                <th className="py-2.5 pr-4 text-right">GPA</th>
                <th className="py-2.5 pr-4 text-right">Attendance</th>
                <th className="py-2.5 pr-4 text-right">Badges</th>
                <th className="py-2.5 text-right">Productivity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/5">
              {rankings.map(({ student, rank, productivityScore, achievements }) => (
                <tr
                  key={student.id}
                  onClick={() => navigate(`/students/${student.id}`)}
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                >
                  <td className="py-3 pr-4 font-mono font-semibold text-slate-500 tabular-nums">
                    #{rank}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={student.avatarUrl} name={student.fullName} size="sm" />
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {student.fullName}
                        </div>
                        <div className="text-xs font-mono text-slate-400">{student.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                    {student.department}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    {student.gpa.toFixed(2)}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    {student.attendance}%
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    {achievements.length}
                  </td>
                  <td className="py-3 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {productivityScore}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </motion.div>
  );
};
