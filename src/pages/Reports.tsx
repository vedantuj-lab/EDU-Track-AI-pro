import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { toast } from 'react-toastify';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { useStudents } from '../context/StudentContext';
import { Department } from '../types/student';
import {
  calculatePlacementReadiness,
  calculateProductivityScore,
  computeAchievements,
  exportStudentsToCSV,
  exportToJSON,
} from '../utils/calculations';

type ReportType = 'student' | 'department' | 'performance';

export const Reports: React.FC = () => {
  const { students, settings } = useStudents();
  const [reportType, setReportType] = useState<ReportType>('student');

  const departmentSummary = useMemo(() => {
    const map = new Map<
      Department,
      {
        department: Department;
        count: number;
        activeCount: number;
        gpaSum: number;
        attSum: number;
        prodSum: number;
        topScholar: string;
        topScore: number;
      }
    >();

    students.forEach((s) => {
      const prod = calculateProductivityScore(s);
      const curr = map.get(s.department) ?? {
        department: s.department,
        count: 0,
        activeCount: 0,
        gpaSum: 0,
        attSum: 0,
        prodSum: 0,
        topScholar: s.fullName,
        topScore: -1,
      };
      curr.count += 1;
      if (s.status === 'Active') curr.activeCount += 1;
      curr.gpaSum += s.gpa;
      curr.attSum += s.attendance;
      curr.prodSum += prod;
      if (prod > curr.topScore) {
        curr.topScore = prod;
        curr.topScholar = s.fullName;
      }
      map.set(s.department, curr);
    });

    return Array.from(map.values()).map((d) => ({
      ...d,
      avgGpa: Number((d.gpaSum / d.count).toFixed(2)),
      avgAttendance: Math.round(d.attSum / d.count),
      avgProductivity: Math.round(d.prodSum / d.count),
    }));
  }, [students]);

  const performanceSummary = useMemo(() => {
    const avgGpa = students.length
      ? (students.reduce((a, s) => a + s.gpa, 0) / students.length).toFixed(2)
      : '0.00';
    const avgAttendance = students.length
      ? Math.round(students.reduce((a, s) => a + s.attendance, 0) / students.length)
      : 0;
    const avgAssignments = students.length
      ? Math.round(
          students.reduce((a, s) => a + s.assignmentCompletion, 0) / students.length
        )
      : 0;
    const readiness = calculatePlacementReadiness(students);
    const watchlist = students.filter((s) => s.watchlist);

    return { avgGpa, avgAttendance, avgAssignments, readiness, watchlist };
  }, [students]);

  const handleExportCSV = () => {
    if (reportType === 'student') {
      exportStudentsToCSV(students, 'edutrack-student-report.csv');
    } else if (reportType === 'department') {
      const headers = [
        'Department',
        'Total Students',
        'Active Students',
        'Avg GPA',
        'Avg Attendance (%)',
        'Avg Productivity (%)',
        'Top Scholar',
      ];
      const rows = departmentSummary.map((d) =>
        [
          d.department,
          d.count,
          d.activeCount,
          d.avgGpa,
          d.avgAttendance,
          d.avgProductivity,
          d.topScholar,
        ].join(',')
      );
      const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'edutrack-department-report.csv';
      a.click();
      URL.revokeObjectURL(url);
    } else {
      exportStudentsToCSV(
        students.filter((s) => s.watchlist || s.gpa >= 3.7),
        'edutrack-performance-report.csv'
      );
    }
    toast.success('CSV report downloaded.');
  };

  const handleExportJSON = () => {
    if (reportType === 'student') {
      exportToJSON(students, 'edutrack-student-report.json');
    } else if (reportType === 'department') {
      exportToJSON(departmentSummary, 'edutrack-department-report.json');
    } else {
      exportToJSON(performanceSummary, 'edutrack-performance-report.json');
    }
    toast.success('JSON report downloaded.');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-600 dark:text-cyan-400">
            Executive Exports
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
            Reports Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate structured academic reports in CSV, JSON, and print-ready PDF format.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:border-cyan-500/40 text-xs font-medium flex items-center gap-2"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:border-violet-500/40 text-xs font-medium flex items-center gap-2"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-semibold flex items-center gap-2"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF Layout</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="no-print flex items-center gap-1 p-1 rounded-xl bg-slate-200/60 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 w-fit">
        {[
          { id: 'student', label: 'Student Report' },
          { id: 'department', label: 'Department Report' },
          { id: 'performance', label: 'Performance Report' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setReportType(tab.id as ReportType)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              reportType === tab.id
                ? 'bg-white dark:bg-violet-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Printable Preview Sheet */}
      <section className="aurora-panel print-container rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="text-xs font-semibold text-violet-600 dark:text-cyan-400">
              {settings.institutionName} · {settings.academicTerm}
            </div>
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mt-1">
              {reportType === 'student'
                ? 'Official Student Roster Report'
                : reportType === 'department'
                ? 'Departmental Academic Summary Report'
                : 'Institutional Performance & Watchlist Report'}
            </h2>
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 sm:text-right">
            <div>Generated: {new Date().toLocaleDateString()}</div>
            <div>Total Records: {students.length}</div>
          </div>
        </div>

        {reportType === 'student' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/15 text-slate-500">
                  <th className="py-2.5 pr-4">ID</th>
                  <th className="py-2.5 pr-4">Student Name</th>
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4 text-right">GPA</th>
                  <th className="py-2.5 pr-4 text-right">Attendance</th>
                  <th className="py-2.5 pr-4 text-right">Badges</th>
                  <th className="py-2.5 text-right">Productivity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                {students.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-4 font-mono">{s.studentId}</td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                      {s.fullName}
                    </td>
                    <td className="py-2.5 pr-4">{s.department}</td>
                    <td className="py-2.5 pr-4">
                      <StatusIndicator status={s.status} />
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                      {s.gpa.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                      {s.attendance}%
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                      {computeAchievements(s).length}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums">
                      {calculateProductivityScore(s)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'department' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/15 text-slate-500">
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 pr-4 text-right">Enrolled</th>
                  <th className="py-2.5 pr-4 text-right">Active</th>
                  <th className="py-2.5 pr-4 text-right">Mean GPA</th>
                  <th className="py-2.5 pr-4 text-right">Mean Attendance</th>
                  <th className="py-2.5 pr-4 text-right">Mean Productivity</th>
                  <th className="py-2.5">Top Ranked Scholar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                {departmentSummary.map((d) => (
                  <tr key={d.department}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {d.department}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">{d.count}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">{d.activeCount}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">
                      {d.avgGpa.toFixed(2)}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">
                      {d.avgAttendance}%
                    </td>
                    <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums">
                      {d.avgProductivity}%
                    </td>
                    <td className="py-3 text-slate-700 dark:text-slate-200">{d.topScholar}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'performance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500">Institutional Mean GPA</div>
                <div className="text-2xl font-mono font-bold mt-1">{performanceSummary.avgGpa}</div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500">Mean Attendance</div>
                <div className="text-2xl font-mono font-bold mt-1">
                  {performanceSummary.avgAttendance}%
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500">Assignment Delivery</div>
                <div className="text-2xl font-mono font-bold mt-1">
                  {performanceSummary.avgAssignments}%
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500">Placement Readiness</div>
                <div className="text-2xl font-mono font-bold mt-1">
                  {performanceSummary.readiness}%
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Advisor Watchlist Cohort ({performanceSummary.watchlist.length})
              </h3>
              {performanceSummary.watchlist.length === 0 ? (
                <p className="text-xs text-slate-500">No students currently flagged on watchlist.</p>
              ) : (
                <div className="space-y-2">
                  {performanceSummary.watchlist.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {s.fullName}
                        </span>{' '}
                        <span className="font-mono text-slate-400">({s.studentId})</span>
                        <div className="text-slate-500 mt-0.5">
                          {s.watchlistReason || 'Requires academic advisor follow-up.'}
                        </div>
                      </div>
                      <div className="font-mono text-right">
                        GPA {s.gpa.toFixed(2)} · Att {s.attendance}%
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </motion.div>
  );
};
