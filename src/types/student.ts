export type StudentStatus = 'Active' | 'On Leave' | 'Probation' | 'Graduated';

export type Gender = 'Female' | 'Male' | 'Non-Binary' | 'Prefer not to say';

export type Department =
  | 'Computer Science'
  | 'Data Science & AI'
  | 'Electrical Engineering'
  | 'Product Design & HCI'
  | 'Mechanical & Robotics'
  | 'Quantitative Finance';

export type AchievementId =
  | 'top-performer'
  | 'perfect-attendance'
  | 'innovation-champion'
  | 'fast-learner'
  | 'team-leader'
  | 'coding-champion';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  criteria: string;
  accent: 'violet' | 'cyan' | 'mint' | 'amber';
}

export interface SkillItem {
  name: string;
  level: number; // 0-100
  category: 'Technical' | 'Analytical' | 'Leadership' | 'Design';
  growthDelta?: number; // e.g., +8 over semester
}

export interface PerformancePoint {
  period: string; // e.g., "Aug", "Sep", "Oct"
  attendance: number;
  gpa: number;
  assignmentCompletion: number;
  activityScore: number;
  projectParticipation: number;
}

export interface StudentNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  category: 'Academic' | 'Advising' | 'Career' | 'Watchlist';
}

export interface SkillLogEntry {
  id: string;
  skillName: string;
  previousLevel: number;
  newLevel: number;
  milestone: string;
  date: string;
}

export interface Student {
  id: string; // UUID or internal key
  studentId: string; // e.g. EDU-2026-1042
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: Gender;
  address: string;
  course: string;
  department: Department;
  year: 1 | 2 | 3 | 4;
  status: StudentStatus;
  gpa: number; // 0.0 - 4.0
  attendance: number; // 0 - 100
  assignmentCompletion: number; // 0 - 100
  activityScore: number; // 0 - 100
  projectParticipation: number; // 0 - 100
  skills: SkillItem[];
  skillLogs: SkillLogEntry[];
  performanceHistory: PerformancePoint[];
  linkedinUrl: string;
  githubUrl: string;
  emergencyContact: string;
  parentName: string;
  avatarUrl: string;
  watchlist: boolean;
  watchlistReason?: string;
  notes: StudentNote[];
  registeredAt: string; // ISO date
  updatedAt: string; // ISO date
}

export type ActivityEventType =
  | 'Student Created'
  | 'Updated'
  | 'Deleted'
  | 'Status Changed'
  | 'Achievement Earned'
  | 'Watchlist Updated'
  | 'Note Added';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  title: string;
  description: string;
  studentId?: string;
  studentName?: string;
  timestamp: string;
  actor: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  read: boolean;
  timestamp: string;
  linkTo?: string;
}

export type WidgetId =
  | 'kpis'
  | 'performanceOverview'
  | 'aiInsights'
  | 'recentRegistrations'
  | 'studentHighlights'
  | 'upcomingActivities';

export interface DashboardWidgetConfig {
  id: WidgetId;
  label: string;
  description: string;
  visible: boolean;
}

export interface AppSettings {
  institutionName: string;
  academicTerm: string;
  attendanceThreshold: number;
  gpaWatchlistThreshold: number;
  compactTables: boolean;
  animationsEnabled: boolean;
}

export interface AIInsight {
  id: string;
  category: 'Attention' | 'Excellence' | 'Department' | 'Skills' | 'Registration' | 'Anomaly';
  title: string;
  summary: string;
  metricValue: string;
  metricLabel: string;
  severity: 'info' | 'positive' | 'warning' | 'critical';
  actionLabel?: string;
  actionRoute?: string;
}

export interface AIRecommendation {
  type: 'Course' | 'Certification' | 'Skill';
  title: string;
  providerOrTrack: string;
  reason: string;
  impact: string;
}

export interface UpcomingActivity {
  id: string;
  title: string;
  department: Department | 'All Departments';
  date: string;
  time: string;
  type: 'Workshop' | 'Review' | 'Hackathon' | 'Career';
  participants: number;
}
