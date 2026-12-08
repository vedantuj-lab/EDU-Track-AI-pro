import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Avatar } from '../components/ui/Avatar';
import { useStudents } from '../context/StudentContext';
import { DEPARTMENTS_COURSES, PRESET_PORTRAITS } from '../data/seedData';
import { Department, Gender, SkillItem, StudentStatus } from '../types/student';
import { generateStudentId } from '../utils/calculations';

const DEPARTMENTS = Object.keys(DEPARTMENTS_COURSES) as Department[];

function isAtLeastAge(dobStr: string, minAge: number): boolean {
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= minAge;
}

const optionalUrlSchema = z
  .string()
  .trim()
  .refine((val) => {
    if (!val) return true;
    try {
      const url = new URL(val);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Enter a valid URL starting with https:// or http://');

const registrationSchema = z.object({
  studentId: z.string().min(5, 'Student ID is required'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid academic or personal email'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s\-()]{8,20}$/, 'Enter a valid phone number (8–20 digits)'),
  dateOfBirth: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((val) => isAtLeastAge(val, 16), 'Student must be at least 16 years old'),
  gender: z.enum(['Female', 'Male', 'Non-Binary', 'Prefer not to say']),
  address: z.string().trim().min(5, 'Residential address is required'),
  department: z.enum([
    'Computer Science',
    'Data Science & AI',
    'Electrical Engineering',
    'Product Design & HCI',
    'Mechanical & Robotics',
    'Quantitative Finance',
  ]),
  course: z.string().min(2, 'Course selection is required'),
  year: z.coerce.number().min(1).max(4),
  status: z.enum(['Active', 'On Leave', 'Probation', 'Graduated']),
  gpa: z.coerce.number().min(0, 'Min 0.0').max(4.0, 'Max 4.0'),
  attendance: z.coerce.number().min(0).max(100),
  linkedinUrl: optionalUrlSchema,
  githubUrl: optionalUrlSchema,
  emergencyContact: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s\-()]{8,20}$/, 'Enter a valid emergency phone number'),
  parentName: z.string().trim().min(2, 'Parent / Guardian name is required'),
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

export const StudentRegistration: React.FC = () => {
  const { students, addStudent } = useStudents();
  const navigate = useNavigate();

  const existingIds = useMemo(() => students.map((s) => s.studentId), [students]);

  const [avatarUrl, setAvatarUrl] = useState<string>(PRESET_PORTRAITS[0]);
  const [skills, setSkills] = useState<SkillItem[]>([
    { name: 'TypeScript', level: 82, category: 'Technical', growthDelta: 6 },
    { name: 'Problem Solving', level: 85, category: 'Analytical', growthDelta: 5 },
    { name: 'Team Collaboration', level: 80, category: 'Leadership', growthDelta: 4 },
  ]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState(75);
  const [newSkillCategory, setNewSkillCategory] =
    useState<SkillItem['category']>('Technical');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema) as never,
    defaultValues: {
      studentId: generateStudentId(existingIds),
      fullName: '',
      email: '',
      phone: '',
      dateOfBirth: '2005-03-15',
      gender: 'Female',
      address: '',
      department: 'Computer Science',
      course: DEPARTMENTS_COURSES['Computer Science'][0],
      year: 1,
      status: 'Active',
      gpa: 3.6,
      attendance: 92,
      linkedinUrl: '',
      githubUrl: '',
      emergencyContact: '',
      parentName: '',
    },
  });

  const selectedDept = watch('department');
  const availableCourses = DEPARTMENTS_COURSES[selectedDept] ?? [];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Profile photo must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        toast.info('Profile photo uploaded.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.warning(`${trimmed} is already added.`);
      return;
    }
    setSkills((prev) => [
      ...prev,
      { name: trimmed, level: newSkillLevel, category: newSkillCategory, growthDelta: 5 },
    ]);
    setNewSkillName('');
  };

  const onSubmit = (data: RegistrationFormValues) => {
    // Duplicate Email Prevention
    const duplicateEmail = students.some(
      (s) => s.email.toLowerCase() === data.email.toLowerCase()
    );
    if (duplicateEmail) {
      setError('email', {
        type: 'manual',
        message: 'A student with this email is already registered.',
      });
      toast.error('Duplicate email detected. Please use a unique student email.');
      return;
    }

    const duplicateId = students.some(
      (s) => s.studentId.toLowerCase() === data.studentId.toLowerCase()
    );
    if (duplicateId) {
      setError('studentId', {
        type: 'manual',
        message: 'Student ID already exists. Regenerate a unique ID.',
      });
      toast.error('Student ID collision detected.');
      return;
    }

    const baseHistory = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((period, idx) => ({
      period,
      attendance: Math.max(60, Math.min(100, Math.round(data.attendance - (5 - idx) * 0.5))),
      gpa: Number(Math.max(2.0, Math.min(4.0, data.gpa - (5 - idx) * 0.03)).toFixed(2)),
      assignmentCompletion: Math.min(100, Math.round(data.attendance - 1)),
      activityScore: 84 + idx,
      projectParticipation: 82 + idx,
    }));

    const created = addStudent({
      studentId: data.studentId,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender as Gender,
      address: data.address,
      department: data.department,
      course: data.course,
      year: data.year as 1 | 2 | 3 | 4,
      status: data.status as StudentStatus,
      gpa: data.gpa,
      attendance: data.attendance,
      assignmentCompletion: Math.min(100, Math.round(data.attendance)),
      activityScore: 86,
      projectParticipation: 88,
      skills,
      performanceHistory: baseHistory,
      linkedinUrl: data.linkedinUrl || '',
      githubUrl: data.githubUrl || '',
      emergencyContact: data.emergencyContact,
      parentName: data.parentName,
      avatarUrl,
      watchlist: false,
    });

    toast.success(`${created.fullName} registered successfully (${created.studentId}).`);
    navigate(`/students/${created.id}`);
  };

  const onInvalid = () => {
    toast.error('Please resolve the highlighted validation errors before submitting.');
  };

  const inputClass =
    'w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-colors';
  const labelClass = 'block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5';
  const errorClass = 'text-xs text-rose-500 mt-1';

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
            Admissions & Enrollment
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
            Smart Student Registration
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Validated intake workflow with automatic ID provisioning, duplicate checks, and skill mapping.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6">
        {/* Profile Photo & Identity Banner */}
        <section className="aurora-panel rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-4">
              <Avatar src={avatarUrl} name={watch('fullName') || 'New Student'} size="xl" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Profile Photo & Student ID
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Upload a portrait photo (max 2MB) or select a studio preset.
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <label className="cursor-pointer px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.05] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-violet-500/40 inline-flex items-center gap-1.5">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  >
                    Use Initials
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {PRESET_PORTRAITS.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setAvatarUrl(src)}
                  className={`rounded-xl p-0.5 border-2 transition-all ${
                    avatarUrl === src
                      ? 'border-violet-500 scale-105'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                  title={`Select portrait ${i + 1}`}
                >
                  <img
                    src={src}
                    alt={`Preset portrait ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
            <div>
              <label className={labelClass}>Student ID (Auto Generated)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  {...register('studentId')}
                  className={`${inputClass} font-mono`}
                />
                <button
                  type="button"
                  onClick={() => setValue('studentId', generateStudentId(existingIds))}
                  className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:text-violet-500 shrink-0"
                  title="Regenerate Student ID"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
              {errors.studentId && <p className={errorClass}>{errors.studentId.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Full Name *</label>
              <input
                type="text"
                placeholder="e.g., Aarav Sharma"
                {...register('fullName')}
                className={inputClass}
              />
              {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Email Address *</label>
              <input
                type="email"
                placeholder="student@aurelia.edu"
                {...register('email')}
                className={inputClass}
              />
              {errors.email && <p className={errorClass}>{errors.email.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Phone Number *</label>
              <input
                type="tel"
                placeholder="+1 (415) 555-0192"
                {...register('phone')}
                className={inputClass}
              />
              {errors.phone && <p className={errorClass}>{errors.phone.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Date of Birth (Min Age 16) *</label>
              <input type="date" {...register('dateOfBirth')} className={inputClass} />
              {errors.dateOfBirth && <p className={errorClass}>{errors.dateOfBirth.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Gender *</label>
              <select {...register('gender')} className={inputClass}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className={labelClass}>Residential Address *</label>
              <input
                type="text"
                placeholder="Street, City, State / Province, Postal Code"
                {...register('address')}
                className={inputClass}
              />
              {errors.address && <p className={errorClass}>{errors.address.message}</p>}
            </div>
          </div>
        </section>

        {/* Academic Assignment */}
        <section className="aurora-panel rounded-2xl p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white mb-4">
            Academic Placement & Initial Metrics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Department *</label>
              <select
                {...register('department')}
                onChange={(e) => {
                  const dept = e.target.value as Department;
                  setValue('department', dept);
                  const firstCourse = DEPARTMENTS_COURSES[dept]?.[0] ?? '';
                  setValue('course', firstCourse);
                }}
                className={inputClass}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Course / Program *</label>
              <select {...register('course')} className={inputClass}>
                {availableCourses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.course && <p className={errorClass}>{errors.course.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Academic Year *</label>
              <select {...register('year')} className={inputClass}>
                <option value={1}>Year 1 (Freshman)</option>
                <option value={2}>Year 2 (Sophomore)</option>
                <option value={3}>Year 3 (Junior)</option>
                <option value={4}>Year 4 (Senior)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Enrollment Status</label>
              <select {...register('status')} className={inputClass}>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Probation">Probation</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Current / Entry GPA (0.0 – 4.0)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4"
                {...register('gpa')}
                className={`${inputClass} font-mono`}
              />
              {errors.gpa && <p className={errorClass}>{errors.gpa.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Initial Attendance (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                {...register('attendance')}
                className={`${inputClass} font-mono`}
              />
              {errors.attendance && <p className={errorClass}>{errors.attendance.message}</p>}
            </div>
          </div>
        </section>

        {/* Skills Matrix Builder */}
        <section className="aurora-panel rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Skill Matrix Setup
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add technical, analytical, design, and leadership competencies.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-5">
            <div className="sm:col-span-5">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Skill name (e.g., PyTorch, Figma, Rust)"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-3">
              <select
                value={newSkillCategory}
                onChange={(e) =>
                  setNewSkillCategory(e.target.value as SkillItem['category'])
                }
                className={inputClass}
              >
                <option value="Technical">Technical</option>
                <option value="Analytical">Analytical</option>
                <option value="Design">Design</option>
                <option value="Leadership">Leadership</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex items-center gap-2 px-3 rounded-xl border border-slate-200 dark:border-white/15">
              <span className="text-xs font-mono text-slate-500 w-7">{newSkillLevel}</span>
              <input
                type="range"
                min={20}
                max={100}
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={handleAddSkill}
                className="w-full h-10 px-4 rounded-xl border border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Skill</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {skills.map((sk) => (
              <div
                key={sk.name}
                className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white truncate">
                      {sk.name}
                    </span>
                    <span className="font-mono text-violet-600 dark:text-cyan-400">
                      {sk.level}/100
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{sk.category}</div>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500"
                      style={{ width: `${sk.level}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSkills((prev) => prev.filter((item) => item.name !== sk.name))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
                  aria-label={`Remove ${sk.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Guardian & External Profiles */}
        <section className="aurora-panel rounded-2xl p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white mb-4">
            Guardian Contacts & Portfolio URLs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Parent / Guardian Name *</label>
              <input
                type="text"
                placeholder="e.g., Priya Sharma"
                {...register('parentName')}
                className={inputClass}
              />
              {errors.parentName && <p className={errorClass}>{errors.parentName.message}</p>}
            </div>

            <div>
              <label className={labelClass}>Emergency Contact Phone *</label>
              <input
                type="tel"
                placeholder="+1 (415) 555-0100"
                {...register('emergencyContact')}
                className={inputClass}
              />
              {errors.emergencyContact && (
                <p className={errorClass}>{errors.emergencyContact.message}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>LinkedIn Profile URL</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/username"
                {...register('linkedinUrl')}
                className={inputClass}
              />
              {errors.linkedinUrl && <p className={errorClass}>{errors.linkedinUrl.message}</p>}
            </div>

            <div>
              <label className={labelClass}>GitHub Profile URL</label>
              <input
                type="url"
                placeholder="https://github.com/username"
                {...register('githubUrl')}
                className={inputClass}
              />
              {errors.githubUrl && <p className={errorClass}>{errors.githubUrl.message}</p>}
            </div>
          </div>
        </section>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pb-6">
          <button
            type="button"
            onClick={() => navigate('/students')}
            className="h-11 px-5 rounded-xl border border-slate-200 dark:border-white/15 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-11 px-6 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-violet-600/25 transition-all"
          >
            <UserPlus className="h-4 w-4" />
            <span>Complete Registration</span>
            <CheckCircle2 className="h-4 w-4 opacity-80" />
          </button>
        </div>
      </form>
    </motion.div>
  );
};
