import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GitCompare, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStudents } from '../../context/StudentContext';
import { useTheme } from '../../context/ThemeContext';
import {
  calculateProductivityScore,
  computeAchievements,
} from '../../utils/calculations';
import { Avatar } from '../ui/Avatar';

interface StudentCompareModalProps {
  open: boolean;
  initialIds?: [string, string] | null;
  onClose: () => void;
}

export const StudentCompareModal: React.FC<StudentCompareModalProps> = ({
  open,
  initialIds,
  onClose,
}) => {
  const { students } = useStudents();
  const { theme } = useTheme();

  const [idA, setIdA] = useState<string>('');
  const [idB, setIdB] = useState<string>('');

  useEffect(() => {
    if (open && students.length >= 2) {
      setIdA(initialIds?.[0] || students[0].id);
      setIdB(
        initialIds?.[1] ||
          (students[1].id === initialIds?.[0] ? students[0].id : students[1].id)
      );
    } else if (open && students.length === 1) {
      setIdA(students[0].id);
      setIdB(students[0].id);
    }
  }, [initialIds, open, students]);

  const studentA = students.find((s) => s.id === idA);
  const studentB = students.find((s) => s.id === idB);

  const comparisonChart = useMemo(() => {
    if (!studentA || !studentB) return [];
    return [
      {
        metric: 'GPA (/100)',
        [studentA.fullName]: Math.round((studentA.gpa / 4.0) * 100),
        [studentB.fullName]: Math.round((studentB.gpa / 4.0) * 100),
      },
      {
        metric: 'Attendance',
        [studentA.fullName]: studentA.attendance,
        [studentB.fullName]: studentB.attendance,
      },
      {
        metric: 'Assignments',
        [studentA.fullName]: studentA.assignmentCompletion,
        [studentB.fullName]: studentB.assignmentCompletion,
      },
      {
        metric: 'Activity',
        [studentA.fullName]: studentA.activityScore,
        [studentB.fullName]: studentB.activityScore,
      },
      {
        metric: 'Projects',
        [studentA.fullName]: studentA.projectParticipation,
        [studentB.fullName]: studentB.projectParticipation,
      },
      {
        metric: 'Productivity',
        [studentA.fullName]: calculateProductivityScore(studentA),
        [studentB.fullName]: calculateProductivityScore(studentB),
      },
    ];
  }, [studentA, studentB]);

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11172D] p-6 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <GitCompare className="h-5 w-5 text-cyan-500" />
                <div>
                  <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                    Side-by-Side Student Comparison
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Evaluate academic metrics, productivity, and badges across two scholars
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comparison"
                className="h-9 w-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {students.length < 2 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                At least 2 student records are needed for side-by-side comparison.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Selector A */}
                  <div className="p-4 rounded-xl border border-violet-500/30 bg-violet-500/[0.04] space-y-3">
                    <select
                      value={idA}
                      onChange={(e) => setIdA(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-medium"
                    >
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} ({s.studentId})
                        </option>
                      ))}
                    </select>
                    {studentA && (
                      <div className="flex items-center gap-3">
                        <Avatar src={studentA.avatarUrl} name={studentA.fullName} size="md" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {studentA.fullName}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {studentA.department} · Yr {studentA.year}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selector B */}
                  <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/[0.04] space-y-3">
                    <select
                      value={idB}
                      onChange={(e) => setIdB(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-medium"
                    >
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} ({s.studentId})
                        </option>
                      ))}
                    </select>
                    {studentB && (
                      <div className="flex items-center gap-3">
                        <Avatar src={studentB.avatarUrl} name={studentB.fullName} size="md" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {studentB.fullName}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {studentB.department} · Yr {studentB.year}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {studentA && studentB && (
                  <>
                    {/* Bar Comparison Chart */}
                    <div className="h-[260px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={comparisonChart} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                          <XAxis dataKey="metric" stroke={axisColor} fontSize={11} />
                          <YAxis domain={[0, 100]} stroke={axisColor} fontSize={11} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: theme === 'dark' ? '#11172D' : '#FFFFFF',
                              borderColor:
                                theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
                              borderRadius: '12px',
                              fontSize: '12px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey={studentA.fullName} fill="#7C3AED" radius={[4, 4, 0, 0]} />
                          <Bar dataKey={studentB.fullName} fill="#06B6D4" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Side-by-Side Table */}
                    <div className="overflow-x-auto border border-slate-200 dark:border-white/10 rounded-xl">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10 text-slate-500">
                            <th className="py-2.5 px-4">Metric</th>
                            <th className="py-2.5 px-4 text-right">{studentA.fullName}</th>
                            <th className="py-2.5 px-4 text-right">{studentB.fullName}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 font-mono tabular-nums">
                          <tr>
                            <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-300">
                              Cumulative GPA
                            </td>
                            <td className="py-2.5 px-4 text-right font-semibold">
                              {studentA.gpa.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-4 text-right font-semibold">
                              {studentB.gpa.toFixed(2)}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-300">
                              Productivity Score
                            </td>
                            <td className="py-2.5 px-4 text-right font-semibold text-violet-600 dark:text-violet-400">
                              {calculateProductivityScore(studentA)}%
                            </td>
                            <td className="py-2.5 px-4 text-right font-semibold text-cyan-600 dark:text-cyan-400">
                              {calculateProductivityScore(studentB)}%
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-300">
                              Attendance Rate
                            </td>
                            <td className="py-2.5 px-4 text-right">{studentA.attendance}%</td>
                            <td className="py-2.5 px-4 text-right">{studentB.attendance}%</td>
                          </tr>
                          <tr>
                            <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-300">
                              Achievements Unlocked
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              {computeAchievements(studentA).length} / 6
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              {computeAchievements(studentB).length} / 6
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-300">
                              Tracked Skills
                            </td>
                            <td className="py-2.5 px-4 text-right">{studentA.skills.length}</td>
                            <td className="py-2.5 px-4 text-right">{studentB.skills.length}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
