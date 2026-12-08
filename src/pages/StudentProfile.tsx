import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Flag,
  GitCompare,
  Github,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Sparkles,
  Trash2,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Avatar } from '../components/ui/Avatar';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { useStudents } from '../context/StudentContext';
import { useTheme } from '../context/ThemeContext';
import { AchievementId, StudentNote, StudentStatus } from '../types/student';
import {
  ACHIEVEMENTS_CATALOG,
  calculateProductivityScore,
  computeAchievements,
  generateAIRecommendations,
} from '../utils/calculations';

interface StudentProfileProps {
  onCompareWith: (studentId: string) => void;
}

export const StudentProfile: React.FC<StudentProfileProps> = ({ onCompareWith }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    students,
    rankedStudents,
    activities,
    updateStudent,
    toggleWatchlist,
    addStudentNote,
    deleteStudentNote,
    addSkillLog,
    deleteStudent,
  } = useStudents();
  const { theme } = useTheme();

  const student = students.find((s) => s.id === id);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'skills' | 'performance' | 'achievements' | 'timeline' | 'notes'
  >('overview');

  const [editingMetrics, setEditingMetrics] = useState(false);
  const [editGpa, setEditGpa] = useState(student?.gpa ?? 3.5);
  const [editAttendance, setEditAttendance] = useState(student?.attendance ?? 90);
  const [editAssignments, setEditAssignments] = useState(student?.assignmentCompletion ?? 90);
  const [editActivity, setEditActivity] = useState(student?.activityScore ?? 85);
  const [editProjects, setEditProjects] = useState(student?.projectParticipation ?? 85);
  const [editPhone, setEditPhone] = useState(student?.phone ?? '');
  const [editAddress, setEditAddress] = useState(student?.address ?? '');

  // Skill growth log form
  const [skillInput, setSkillInput] = useState('');
  const [skillNewLevel, setSkillNewLevel] = useState(85);
  const [skillMilestone, setSkillMilestone] = useState('');

  // Advisor note form
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState<StudentNote['category']>('Academic');
  const [noteAuthor, setNoteAuthor] = useState('Dr. Elena Vance');

  const rankInfo = useMemo(
    () => rankedStudents.find((r) => r.student.id === id),
    [id, rankedStudents]
  );

  if (!student) {
    return (
      <div className="aurora-panel rounded-2xl p-12 text-center max-w-lg mx-auto mt-12">
        <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
          Student Record Not Found
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          This student record may have been removed or the URL is invalid.
        </p>
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="mt-5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  const productivityScore = calculateProductivityScore(student);
  const earnedAchievements = computeAchievements(student);
  const earnedIds = new Set(earnedAchievements.map((a) => a.id));
  const recommendations = generateAIRecommendations(student);
  const studentTimeline = activities.filter((ev) => ev.studentId === student.id);

  const radarData = student.skills.map((sk) => ({
    skill: sk.name,
    level: sk.level,
    fullMark: 100,
  }));

  const chartData = student.performanceHistory.map((pt) => ({
    period: pt.period,
    Attendance: pt.attendance,
    'GPA Index': Math.round((pt.gpa / 4.0) * 100),
    Assignments: pt.assignmentCompletion,
    Activity: pt.activityScore,
    Projects: pt.projectParticipation,
  }));

  const startEdit = () => {
    setEditGpa(student.gpa);
    setEditAttendance(student.attendance);
    setEditAssignments(student.assignmentCompletion);
    setEditActivity(student.activityScore);
    setEditProjects(student.projectParticipation);
    setEditPhone(student.phone);
    setEditAddress(student.address);
    setEditingMetrics(true);
  };

  const saveEdit = () => {
    updateStudent(student.id, {
      gpa: Math.min(4.0, Math.max(0, Number(editGpa))),
      attendance: Math.min(100, Math.max(0, Number(editAttendance))),
      assignmentCompletion: Math.min(100, Math.max(0, Number(editAssignments))),
      activityScore: Math.min(100, Math.max(0, Number(editActivity))),
      projectParticipation: Math.min(100, Math.max(0, Number(editProjects))),
      phone: editPhone,
      address: editAddress,
    });
    setEditingMetrics(false);
    toast.success('Student profile and metrics updated.');
  };

  const handleAddSkillLog = (e: React.FormEvent) => {
    e.preventDefault();
    const name = skillInput.trim() || student.skills[0]?.name || 'TypeScript';
    const milestone = skillMilestone.trim();
    if (!milestone) {
      toast.warning('Please enter a milestone description.');
      return;
    }
    addSkillLog(student.id, name, skillNewLevel, milestone);
    setSkillMilestone('');
    setSkillInput('');
    toast.success(`Logged skill growth for ${name}.`);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    addStudentNote(student.id, {
      author: noteAuthor.trim() || 'Academic Advisor',
      content: noteContent.trim(),
      category: noteCategory,
    });
    setNoteContent('');
    toast.success('Advisor note saved.');
  };

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Back bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Student Directory</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onCompareWith(student.id)}
            className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-xs font-medium flex items-center gap-1.5 hover:border-cyan-500/40"
          >
            <GitCompare className="h-3.5 w-3.5 text-cyan-500" />
            <span>Compare</span>
          </button>

          <button
            type="button"
            onClick={() => {
              toggleWatchlist(student.id);
              toast.info(
                student.watchlist
                  ? 'Removed from advisor watchlist.'
                  : 'Flagged on advisor watchlist.'
              );
            }}
            className={`h-9 px-3.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
              student.watchlist
                ? 'border-amber-500/50 bg-amber-500/12 text-amber-600 dark:text-amber-400'
                : 'border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-200'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{student.watchlist ? 'On Watchlist' : 'Flag Watchlist'}</span>
          </button>

          <button
            type="button"
            onClick={startEdit}
            className="h-9 px-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Metrics</span>
          </button>

          <button
            type="button"
            onClick={() => {
              deleteStudent(student.id);
              toast.success(`${student.fullName} deleted.`);
              navigate('/students');
            }}
            className="h-9 w-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-500/40"
            title="Delete Student"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <section className="aurora-panel aurora-gradient-border rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar src={student.avatarUrl} name={student.fullName} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                  {student.fullName}
                </h1>
                <StatusIndicator status={student.status} />
                {student.watchlist && (
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                    <Flag className="h-3 w-3" />
                    Watchlist
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono text-slate-700 dark:text-slate-200">
                  {student.studentId}
                </span>
                <span>·</span>
                <span>{student.department}</span>
                <span>·</span>
                <span>{student.course}</span>
                <span>·</span>
                <span>Year {student.year}</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {student.email}
                </span>
                {student.linkedinUrl && (
                  <a
                    href={student.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:underline"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {student.githubUrl && (
                  <a
                    href={student.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-400 hover:underline"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200/80 dark:border-white/10 lg:pl-6 shrink-0">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Smart Rank</div>
              <div className="text-xl font-mono font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                #{rankInfo?.rank ?? '-'}
                <span className="text-xs font-normal text-slate-400">
                  /{students.length}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Productivity</div>
              <div className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
                {productivityScore}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Cumulative GPA</div>
              <div className="text-xl font-mono font-bold text-violet-600 dark:text-violet-400 mt-0.5 tabular-nums">
                {student.gpa.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Attendance</div>
              <div className="text-xl font-mono font-bold text-cyan-600 dark:text-cyan-400 mt-0.5 tabular-nums">
                {student.attendance}%
              </div>
            </div>
          </div>
        </div>

        {/* Inline Metric Editor */}
        {editingMetrics && (
          <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-white/10">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                Edit Academic & Contact Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingMetrics(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Status</label>
                <select
                  value={student.status}
                  onChange={(e) =>
                    updateStudent(student.id, { status: e.target.value as StudentStatus })
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Probation">Probation</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">GPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  value={editGpa}
                  onChange={(e) => setEditGpa(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Attendance %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={editAttendance}
                  onChange={(e) => setEditAttendance(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Assignments %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={editAssignments}
                  onChange={(e) => setEditAssignments(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Activity %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={editActivity}
                  onChange={(e) => setEditActivity(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Projects %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={editProjects}
                  onChange={(e) => setEditProjects(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={saveEdit}
                  className="w-full h-9 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Section Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/60 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 overflow-x-auto">
        {[
          { id: 'overview', label: 'Personal & Academic' },
          { id: 'skills', label: 'Skill Matrix' },
          { id: 'performance', label: 'Performance Tracker' },
          { id: 'achievements', label: `Achievements (${earnedAchievements.length}/6)` },
          { id: 'timeline', label: 'Timeline' },
          { id: 'notes', label: `Advisor Notes (${student.notes.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-white dark:bg-violet-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Personal & Academic Details */}
          <div className="lg:col-span-7 space-y-6">
            <section className="aurora-panel rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <User className="h-4 w-4 text-violet-500" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Personal Information
                </h2>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Phone</dt>
                  <dd className="mt-1 font-mono text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {student.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Date of Birth</dt>
                  <dd className="mt-1 font-mono text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {student.dateOfBirth}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Gender</dt>
                  <dd className="mt-1 text-slate-900 dark:text-slate-100">{student.gender}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Parent / Guardian</dt>
                  <dd className="mt-1 text-slate-900 dark:text-slate-100">
                    {student.parentName} ({student.emergencyContact})
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Address</dt>
                  <dd className="mt-1 text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    {student.address}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="aurora-panel rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-4 w-4 text-cyan-500" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Academic Information
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Assignment Completion', val: `${student.assignmentCompletion}%` },
                  { label: 'Activity Score', val: `${student.activityScore}%` },
                  { label: 'Project Participation', val: `${student.projectParticipation}%` },
                  { label: 'Enrolled Date', val: student.registeredAt.slice(0, 10) },
                  { label: 'Last Updated', val: student.updatedAt.slice(0, 10) },
                  { label: 'Cohort Year', val: `Year ${student.year}` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.label}
                    </div>
                    <div className="mt-1 text-sm font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* AI Recommendations */}
          <div className="lg:col-span-5">
            <section className="aurora-panel aurora-gradient-border rounded-2xl p-6 h-full">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-4 w-4 text-violet-500 dark:text-cyan-400" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  AI Career & Academic Recommendations
                </h2>
              </div>
              <div className="space-y-3.5">
                {recommendations.map((rec, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.025]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-violet-600 dark:text-cyan-400">
                        Recommended {rec.type}
                      </span>
                      <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                        {rec.impact}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                      {rec.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {rec.providerOrTrack}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {rec.reason}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'skills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 aurora-panel rounded-2xl p-6 flex flex-col">
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white mb-2">
              Competency Radar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Balanced multi-axis view of tracked student competencies
            </p>
            <div className="h-[300px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke={gridStroke} />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: axisColor, fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name={student.fullName}
                    dataKey="level"
                    stroke="#7C3AED"
                    fill="#06B6D4"
                    fillOpacity={0.28}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-7 aurora-panel rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Skill Matrix & Growth Tracking
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Log project milestones to evolve competency levels over time
              </p>
            </div>

            <div className="space-y-3.5">
              {student.skills.map((sk) => (
                <div key={sk.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {sk.name}
                      </span>
                      <span className="text-slate-400">· {sk.category}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      {sk.growthDelta !== undefined && sk.growthDelta > 0 && (
                        <span className="text-emerald-600 dark:text-emerald-400 text-[11px]">
                          +{sk.growthDelta} pts
                        </span>
                      )}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {sk.level}/100
                      </span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400 transition-all duration-300"
                      style={{ width: `${sk.level}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddSkillLog}
              className="pt-5 border-t border-slate-200/80 dark:border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                list="student-skills-list"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Skill name (select or add new)"
                className="sm:col-span-4 h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
              />
              <datalist id="student-skills-list">
                {student.skills.map((s) => (
                  <option key={s.name} value={s.name} />
                ))}
              </datalist>
              <input
                type="number"
                min={1}
                max={100}
                value={skillNewLevel}
                onChange={(e) => setSkillNewLevel(Number(e.target.value))}
                className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
              />
              <input
                type="text"
                value={skillMilestone}
                onChange={(e) => setSkillMilestone(e.target.value)}
                placeholder="Milestone (e.g., Built capstone microservice)"
                className="sm:col-span-4 h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
              />
              <button
                type="submit"
                className="sm:col-span-2 h-9 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log</span>
              </button>
            </form>

            {student.skillLogs.length > 0 && (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-semibold text-slate-500">Growth History</h3>
                {student.skillLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/10"
                  >
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {log.skillName}
                      </span>{' '}
                      <span className="text-slate-500 dark:text-slate-400">
                        — {log.milestone}
                      </span>
                    </div>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 shrink-0 ml-3">
                      {log.previousLevel} → {log.newLevel} ({log.date})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'performance' && (
        <section className="aurora-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-cyan-500" />
                <span>Multi-Metric Performance Tracker</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Attendance, GPA index, assignments, activities, and project participation trends
              </p>
            </div>
          </div>

          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="period" stroke={axisColor} fontSize={12} />
                <YAxis domain={[50, 100]} stroke={axisColor} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#11172D' : '#FFFFFF',
                    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="Attendance" stroke="#06B6D4" strokeWidth={2.2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="GPA Index" stroke="#7C3AED" strokeWidth={2.2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Assignments" stroke="#34D399" strokeWidth={2} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="Activity" stroke="#F59E0B" strokeWidth={2} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="Projects" stroke="#EC4899" strokeWidth={2} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {activeTab === 'achievements' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Object.keys(ACHIEVEMENTS_CATALOG) as AchievementId[]).map((aid) => {
            const badge = ACHIEVEMENTS_CATALOG[aid];
            const unlocked = earnedIds.has(aid);
            return (
              <div
                key={aid}
                className={`aurora-panel rounded-2xl p-5 transition-all ${
                  unlocked
                    ? 'aurora-gradient-border'
                    : 'opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-cyan-400">
                    {unlocked ? (
                      <Award className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Lock className="h-4 w-4 text-slate-400" />
                    )}
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {badge.criteria}
                  </span>
                </div>
                <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white mt-3">
                  {badge.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </section>
      )}

      {activeTab === 'timeline' && (
        <section className="aurora-panel rounded-2xl p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white mb-4">
            Student Activity Timeline
          </h2>
          {studentTimeline.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No individual activity logs recorded yet for {student.fullName}.
            </p>
          ) : (
            <div className="space-y-4">
              {studentTimeline.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-white/10 last:border-0 last:pb-0"
                >
                  <div>
                    <div className="text-xs font-medium text-violet-600 dark:text-cyan-400">
                      {ev.type} · {ev.actor}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      {ev.title}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {ev.description}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-400 shrink-0">
                    {new Date(ev.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'notes' && (
        <section className="aurora-panel rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Advisor Notes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Private academic advising notes stored locally with the student record.
            </p>
          </div>

          <form onSubmit={handleAddNote} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              value={noteAuthor}
              onChange={(e) => setNoteAuthor(e.target.value)}
              placeholder="Advisor name"
              className="sm:col-span-3 h-10 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
            />
            <select
              value={noteCategory}
              onChange={(e) => setNoteCategory(e.target.value as StudentNote['category'])}
              className="sm:col-span-2 h-10 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
            >
              <option value="Academic">Academic</option>
              <option value="Advising">Advising</option>
              <option value="Career">Career</option>
              <option value="Watchlist">Watchlist</option>
            </select>
            <input
              type="text"
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write advising or performance note..."
              className="sm:col-span-5 h-10 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Add Note</span>
            </button>
          </form>

          <div className="space-y-3">
            {student.notes.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No advisor notes yet.</p>
            ) : (
              student.notes.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-violet-600 dark:text-cyan-400">
                        {n.category}
                      </span>
                      <span>·</span>
                      <span>{n.author}</span>
                      <span>·</span>
                      <span className="font-mono">{n.createdAt.slice(0, 10)}</span>
                    </div>
                    <p className="text-sm text-slate-900 dark:text-slate-100 mt-1.5">
                      {n.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      deleteStudentNote(student.id, n.id);
                      toast.info('Note removed.');
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                    aria-label="Delete note"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </motion.div>
  );
};
