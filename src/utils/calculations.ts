import {
  AchievementDefinition,
  AchievementId,
  AIInsight,
  AIRecommendation,
  Department,
  Student,
} from '../types/student';

export const ACHIEVEMENTS_CATALOG: Record<AchievementId, AchievementDefinition> = {
  'top-performer': {
    id: 'top-performer',
    title: 'Top Performer',
    description: 'Maintained a cumulative GPA of 3.80 or higher with strong coursework delivery.',
    criteria: 'GPA >= 3.80',
    accent: 'violet',
  },
  'perfect-attendance': {
    id: 'perfect-attendance',
    title: 'Perfect Attendance',
    description: 'Consistently present across lectures, labs, and studio critiques.',
    criteria: 'Attendance >= 96%',
    accent: 'mint',
  },
  'innovation-champion': {
    id: 'innovation-champion',
    title: 'Innovation Champion',
    description: 'High project participation and interdisciplinary prototype output.',
    criteria: 'Projects >= 90%',
    accent: 'cyan',
  },
  'fast-learner': {
    id: 'fast-learner',
    title: 'Fast Learner',
    description: 'Completed 92%+ of assignments ahead of schedule with strong skill velocity.',
    criteria: 'Assignments >= 92%',
    accent: 'violet',
  },
  'team-leader': {
    id: 'team-leader',
    title: 'Team Leader',
    description: 'Active cohort leadership across clubs, peer mentoring, and campus activities.',
    criteria: 'Activity Score >= 88%',
    accent: 'amber',
  },
  'coding-champion': {
    id: 'coding-champion',
    title: 'Coding Champion',
    description: 'Demonstrated mastery in core technical and engineering competencies.',
    criteria: 'Technical Skill >= 88',
    accent: 'cyan',
  },
};

export function calculateProductivityScore(student: Pick<
  Student,
  'gpa' | 'attendance' | 'assignmentCompletion' | 'activityScore' | 'projectParticipation'
>): number {
  const gpaNormalized = (student.gpa / 4.0) * 100;
  const weighted =
    gpaNormalized * 0.32 +
    student.attendance * 0.24 +
    student.assignmentCompletion * 0.22 +
    student.activityScore * 0.12 +
    student.projectParticipation * 0.1;

  return Math.round(Math.min(100, Math.max(0, weighted)));
}

export function computeAchievements(student: Student): AchievementDefinition[] {
  const earned: AchievementDefinition[] = [];
  if (student.gpa >= 3.8) earned.push(ACHIEVEMENTS_CATALOG['top-performer']);
  if (student.attendance >= 96) earned.push(ACHIEVEMENTS_CATALOG['perfect-attendance']);
  if (student.projectParticipation >= 90) earned.push(ACHIEVEMENTS_CATALOG['innovation-champion']);
  if (student.assignmentCompletion >= 92) earned.push(ACHIEVEMENTS_CATALOG['fast-learner']);
  if (student.activityScore >= 88) earned.push(ACHIEVEMENTS_CATALOG['team-leader']);

  const maxTechSkill = student.skills
    .filter((s) => s.category === 'Technical' || s.category === 'Analytical')
    .reduce((acc, s) => Math.max(acc, s.level), 0);
  if (maxTechSkill >= 88) earned.push(ACHIEVEMENTS_CATALOG['coding-champion']);

  return earned;
}

export interface RankedStudent {
  student: Student;
  rank: number;
  productivityScore: number;
  achievements: AchievementDefinition[];
}

export function computeStudentRankings(students: Student[]): RankedStudent[] {
  const scored = students.map((student) => ({
    student,
    productivityScore: calculateProductivityScore(student),
    achievements: computeAchievements(student),
  }));

  scored.sort((a, b) => {
    if (b.productivityScore !== a.productivityScore) {
      return b.productivityScore - a.productivityScore;
    }
    return b.student.gpa - a.student.gpa;
  });

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

export function calculatePlacementReadiness(students: Student[]): number {
  if (students.length === 0) return 0;
  const activeOrGrad = students.filter((s) => s.status === 'Active' || s.status === 'Graduated');
  const pool = activeOrGrad.length > 0 ? activeOrGrad : students;
  const sum = pool.reduce((acc, s) => {
    const avgSkill =
      s.skills.length > 0
        ? s.skills.reduce((a, sk) => a + sk.level, 0) / s.skills.length
        : 65;
    const score =
      (s.gpa / 4.0) * 35 +
      s.projectParticipation * 0.25 +
      s.assignmentCompletion * 0.2 +
      avgSkill * 0.2;
    return acc + score;
  }, 0);
  return Math.round(sum / pool.length);
}

export function generateAIInsights(
  students: Student[],
  attendanceThreshold = 78,
  gpaThreshold = 2.8
): AIInsight[] {
  if (students.length === 0) {
    return [
      {
        id: 'empty-cohort',
        category: 'Registration',
        title: 'No student records available',
        summary: 'Register your first student or restore sample records to activate cohort analytics.',
        metricValue: '0',
        metricLabel: 'Cohort Size',
        severity: 'info',
        actionLabel: 'Register Student',
        actionRoute: '/register',
      },
    ];
  }

  const insights: AIInsight[] = [];

  // 1. Students needing attention
  const attentionList = students.filter(
    (s) => s.watchlist || s.attendance < attendanceThreshold || s.gpa < gpaThreshold
  );
  insights.push({
    id: 'attention-alert',
    category: 'Attention',
    title:
      attentionList.length > 0
        ? `${attentionList.length} student${attentionList.length > 1 ? 's' : ''} flagged for advisor check-in`
        : 'All students meeting academic thresholds',
    summary:
      attentionList.length > 0
        ? `${attentionList
            .slice(0, 2)
            .map((s) => s.fullName)
            .join(', ')}${attentionList.length > 2 ? ` and ${attentionList.length - 2} more` : ''} show attendance below ${attendanceThreshold}% or GPA under ${gpaThreshold.toFixed(1)}.`
        : `Zero active students fell below the ${attendanceThreshold}% attendance or ${gpaThreshold.toFixed(1)} GPA watch threshold.`,
    metricValue: `${attentionList.length}`,
    metricLabel: 'Watchlist Count',
    severity: attentionList.length > 0 ? 'warning' : 'positive',
    actionLabel: 'Review Directory',
    actionRoute: '/students?watchlist=true',
  });

  // 2. High performing students
  const rankings = computeStudentRankings(students);
  const top3 = rankings.slice(0, 3);
  const topAvgGpa =
    top3.reduce((acc, r) => acc + r.student.gpa, 0) / Math.max(1, top3.length);
  insights.push({
    id: 'high-performers',
    category: 'Excellence',
    title: `${top3[0]?.student.fullName ?? 'Cohort Lead'} leads campus productivity`,
    summary: `Top ${top3.length} scholars average a ${topAvgGpa.toFixed(2)} GPA and ${top3[0]?.productivityScore ?? 0}% productivity index across labs and capstones.`,
    metricValue: `${top3[0]?.productivityScore ?? 0}%`,
    metricLabel: 'Peak Score',
    severity: 'positive',
    actionLabel: 'Open Top Profile',
    actionRoute: top3[0] ? `/students/${top3[0].student.id}` : '/students',
  });

  // 3. Most active department
  const deptMap = new Map<Department, { count: number; activitySum: number; prodSum: number }>();
  students.forEach((s) => {
    const curr = deptMap.get(s.department) ?? { count: 0, activitySum: 0, prodSum: 0 };
    curr.count += 1;
    curr.activitySum += s.activityScore;
    curr.prodSum += calculateProductivityScore(s);
    deptMap.set(s.department, curr);
  });
  let topDept: Department = students[0].department;
  let topDeptScore = -1;
  deptMap.forEach((val, dept) => {
    const avg = val.activitySum / val.count;
    if (avg > topDeptScore) {
      topDeptScore = avg;
      topDept = dept;
    }
  });
  insights.push({
    id: 'most-active-dept',
    category: 'Department',
    title: `${topDept} leads engagement`,
    summary: `${topDept} maintains an average activity score of ${Math.round(topDeptScore)}%, outperforming the university baseline by ${Math.max(1, Math.round(topDeptScore - 78))} pts.`,
    metricValue: `${Math.round(topDeptScore)}%`,
    metricLabel: 'Dept Engagement',
    severity: 'info',
    actionLabel: 'View Analytics',
    actionRoute: '/analytics',
  });

  // 4. Skill trends
  const skillStats = new Map<string, { count: number; sum: number; growthSum: number }>();
  students.forEach((s) => {
    s.skills.forEach((sk) => {
      const prev = skillStats.get(sk.name) ?? { count: 0, sum: 0, growthSum: 0 };
      prev.count += 1;
      prev.sum += sk.level;
      prev.growthSum += sk.growthDelta ?? 4;
      skillStats.set(sk.name, prev);
    });
  });
  const sortedSkills = Array.from(skillStats.entries()).sort((a, b) => b[1].count - a[1].count);
  const topSkill = sortedSkills[0];
  if (topSkill) {
    insights.push({
      id: 'skill-trends',
      category: 'Skills',
      title: `${topSkill[0]} proficiency surging across cohorts`,
      summary: `${topSkill[1].count} enrolled students track ${topSkill[0]} at an average mastery of ${Math.round(topSkill[1].sum / topSkill[1].count)}/100 (+${Math.round(topSkill[1].growthSum / topSkill[1].count)} pts this term).`,
      metricValue: `${Math.round(topSkill[1].sum / topSkill[1].count)}/100`,
      metricLabel: 'Avg Mastery',
      severity: 'positive',
      actionLabel: 'Inspect Skills',
      actionRoute: '/analytics',
    });
  }

  // 5. Registration trends
  const now = new Date();
  const recent30 = students.filter((s) => {
    const d = new Date(s.registeredAt);
    return (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24) <= 30;
  });
  insights.push({
    id: 'registration-trend',
    category: 'Registration',
    title: `${recent30.length} new registrations in last 30 days`,
    summary: `Intake velocity remains healthy across Year 1–2 cohorts, representing ${Math.round((recent30.length / students.length) * 100)}% of total tracked enrollment.`,
    metricValue: `+${recent30.length}`,
    metricLabel: '30d Intake',
    severity: 'info',
    actionLabel: 'Register Student',
    actionRoute: '/register',
  });

  // 6. Attendance anomalies
  const avgAtt = students.reduce((a, s) => a + s.attendance, 0) / students.length;
  const anomalies = students.filter((s) => avgAtt - s.attendance >= 12);
  insights.push({
    id: 'attendance-anomaly',
    category: 'Anomaly',
    title:
      anomalies.length > 0
        ? `${anomalies.length} attendance variance outlier${anomalies.length > 1 ? 's' : ''} detected`
        : 'Attendance variance within normal bounds',
    summary:
      anomalies.length > 0
        ? `Cohort mean is ${avgAtt.toFixed(1)}%. ${anomalies[0].fullName} (${anomalies[0].attendance}%) deviates by ${(avgAtt - anomalies[0].attendance).toFixed(1)}% from peer average.`
        : `All enrolled students stay within 12% of the ${avgAtt.toFixed(1)}% campus attendance baseline.`,
    metricValue: `${avgAtt.toFixed(1)}%`,
    metricLabel: 'Cohort Mean',
    severity: anomalies.length > 0 ? 'critical' : 'positive',
    actionLabel: anomalies[0] ? 'Inspect Profile' : 'View Reports',
    actionRoute: anomalies[0] ? `/students/${anomalies[0].id}` : '/reports',
  });

  return insights;
}

export function generateAIRecommendations(student: Student): AIRecommendation[] {
  const recs: AIRecommendation[] = [];
  const sortedSkills = [...student.skills].sort((a, b) => a.level - b.level);
  const lowestSkill = sortedSkills[0];

  const deptCourses: Record<Department, { course: string; cert: string }> = {
    'Computer Science': {
      course: 'Distributed Systems & Cloud Architecture',
      cert: 'AWS Certified Solutions Architect – Associate',
    },
    'Data Science & AI': {
      course: 'Applied Transformer Architectures & MLOps',
      cert: 'TensorFlow / PyTorch Production ML Specialist',
    },
    'Electrical Engineering': {
      course: 'Embedded Systems & FPGA Verification',
      cert: 'IEEE Embedded Control Systems Micro-Credential',
    },
    'Product Design & HCI': {
      course: 'Design Systems Engineering & Motion Prototypes',
      cert: 'Nielsen Norman UX Certification (NN/g)',
    },
    'Mechanical & Robotics': {
      course: 'Autonomous Kinematics & ROS 2 Navigation',
      cert: 'Certified SOLIDWORKS & Mechatronics Specialist',
    },
    'Quantitative Finance': {
      course: 'Stochastic Modeling & Algorithmic Risk',
      cert: 'CFA Quantitative Methods & Python Track',
    },
  };

  const track = deptCourses[student.department];

  recs.push({
    type: 'Course',
    title: track.course,
    providerOrTrack: `${student.department} Honors Elective`,
    reason:
      student.gpa >= 3.6
        ? `Your ${student.gpa.toFixed(2)} GPA qualifies you for accelerated capstone placement.`
        : 'Builds structured project portfolio hours to lift overall semester performance.',
    impact: '+8% Placement Readiness',
  });

  recs.push({
    type: 'Certification',
    title: track.cert,
    providerOrTrack: 'Industry Credential Track',
    reason: `Directly complements ${student.course} coursework and boosts technical interview conversion.`,
    impact: 'High Recruiter Signal',
  });

  if (lowestSkill) {
    recs.push({
      type: 'Skill',
      title: `Advance ${lowestSkill.name} from ${lowestSkill.level} to 85+`,
      providerOrTrack: `${lowestSkill.category} Competency Lab`,
      reason: `${lowestSkill.name} is currently your lowest tracked competency; closing this gap balances your radar profile.`,
      impact: '+6 pts Productivity Score',
    });
  } else {
    recs.push({
      type: 'Skill',
      title: 'Technical Communication & Architecture Reviews',
      providerOrTrack: 'Leadership Competency Lab',
      reason: 'Strengthens cross-functional capstone demos and team leadership reviews.',
      impact: '+5 pts Activity Score',
    });
  }

  return recs;
}

export function generateStudentId(existingIds: string[]): string {
  const year = new Date().getFullYear();
  let candidate = '';
  let attempts = 0;
  do {
    const num = Math.floor(1000 + Math.random() * 9000);
    candidate = `EDU-${year}-${num}`;
    attempts += 1;
  } while (existingIds.includes(candidate) && attempts < 100);
  return candidate;
}

export function exportStudentsToCSV(students: Student[], filename = 'edutrack-students.csv') {
  const headers = [
    'Student ID',
    'Full Name',
    'Email',
    'Phone',
    'Department',
    'Course',
    'Year',
    'Status',
    'GPA',
    'Attendance (%)',
    'Assignment Completion (%)',
    'Activity Score (%)',
    'Project Participation (%)',
    'Productivity Score',
    'Watchlist',
    'Registered At',
  ];

  const escape = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = students.map((s) =>
    [
      s.studentId,
      s.fullName,
      s.email,
      s.phone,
      s.department,
      s.course,
      s.year,
      s.status,
      s.gpa.toFixed(2),
      s.attendance,
      s.assignmentCompletion,
      s.activityScore,
      s.projectParticipation,
      calculateProductivityScore(s),
      s.watchlist ? 'Yes' : 'No',
      s.registeredAt.slice(0, 10),
    ]
      .map(escape)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToJSON(data: unknown, filename = 'edutrack-export.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
