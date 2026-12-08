import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  DEFAULT_WIDGETS,
  INITIAL_ACTIVITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_STUDENTS,
} from '../data/seedData';
import {
  ActivityEvent,
  ActivityEventType,
  AppSettings,
  DashboardWidgetConfig,
  NotificationItem,
  SkillLogEntry,
  Student,
  StudentNote,
  StudentStatus,
  WidgetId,
} from '../types/student';
import { computeAchievements, computeStudentRankings, RankedStudent } from '../utils/calculations';

const KEYS = {
  students: 'edutrack_students_v1',
  activities: 'edutrack_activities_v1',
  notifications: 'edutrack_notifications_v1',
  settings: 'edutrack_settings_v1',
  widgets: 'edutrack_widgets_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface StudentContextValue {
  students: Student[];
  rankedStudents: RankedStudent[];
  activities: ActivityEvent[];
  notifications: NotificationItem[];
  unreadCount: number;
  settings: AppSettings;
  widgets: DashboardWidgetConfig[];
  addStudent: (student: Omit<Student, 'id' | 'registeredAt' | 'updatedAt' | 'notes' | 'skillLogs'>) => Student;
  updateStudent: (id: string, patch: Partial<Student>, customEventTitle?: string) => void;
  deleteStudent: (id: string) => void;
  bulkDeleteStudents: (ids: string[]) => void;
  bulkUpdateStatus: (ids: string[], status: StudentStatus) => void;
  bulkToggleWatchlist: (ids: string[], watchlist: boolean) => void;
  toggleWatchlist: (id: string, reason?: string) => void;
  addStudentNote: (studentId: string, note: Omit<StudentNote, 'id' | 'createdAt'>) => void;
  deleteStudentNote: (studentId: string, noteId: string) => void;
  addSkillLog: (studentId: string, skillName: string, newLevel: number, milestone: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleWidgetVisibility: (id: WidgetId) => void;
  resetWidgets: () => void;
  resetDemoData: () => void;
  clearAllData: () => void;
  clearActivityLog: () => void;
}

const StudentContext = createContext<StudentContextValue | undefined>(undefined);

export const StudentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<Student[]>(() =>
    readStorage<Student[]>(KEYS.students, INITIAL_STUDENTS)
  );
  const [activities, setActivities] = useState<ActivityEvent[]>(() =>
    readStorage<ActivityEvent[]>(KEYS.activities, INITIAL_ACTIVITIES)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>(KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    readStorage<AppSettings>(KEYS.settings, DEFAULT_SETTINGS)
  );
  const [widgets, setWidgets] = useState<DashboardWidgetConfig[]>(() =>
    readStorage<DashboardWidgetConfig[]>(KEYS.widgets, DEFAULT_WIDGETS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.students, JSON.stringify(students));
    } catch {
      // ignore quota errors
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.activities, JSON.stringify(activities));
    } catch {
      // ignore
    }
  }, [activities]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.notifications, JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.widgets, JSON.stringify(widgets));
    } catch {
      // ignore
    }
  }, [widgets]);

  const rankedStudents = useMemo(() => computeStudentRankings(students), [students]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const pushActivity = useCallback(
    (
      type: ActivityEventType,
      title: string,
      description: string,
      student?: { id?: string; fullName?: string },
      actor = 'Academic Administrator'
    ) => {
      const event: ActivityEvent = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        title,
        description,
        studentId: student?.id,
        studentName: student?.fullName,
        timestamp: new Date().toISOString(),
        actor,
      };
      setActivities((prev) => [event, ...prev]);
    },
    []
  );

  const pushNotification = useCallback(
    (item: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>) => {
      const next: NotificationItem = {
        ...item,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        read: false,
        timestamp: new Date().toISOString(),
      };
      setNotifications((prev) => [next, ...prev].slice(0, 40));
    },
    []
  );

  const addStudent = useCallback(
    (input: Omit<Student, 'id' | 'registeredAt' | 'updatedAt' | 'notes' | 'skillLogs'>) => {
      const now = new Date().toISOString();
      const autoWatchlist =
        input.watchlist ||
        input.attendance < settings.attendanceThreshold ||
        input.gpa < settings.gpaWatchlistThreshold;

      const created: Student = {
        ...input,
        id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        watchlist: autoWatchlist,
        watchlistReason: autoWatchlist
          ? input.watchlistReason || 'Automatically flagged by threshold monitor.'
          : undefined,
        notes: [],
        skillLogs: [],
        registeredAt: now,
        updatedAt: now,
      };

      setStudents((prev) => [created, ...prev]);
      pushActivity(
        'Student Created',
        `${created.fullName} registered in ${created.department}`,
        `Assigned ID ${created.studentId} for ${created.course} (Year ${created.year}).`,
        created
      );

      const earned = computeAchievements(created);
      if (earned.length > 0) {
        pushActivity(
          'Achievement Earned',
          `${created.fullName} earned ${earned[0].title}`,
          `Qualified at enrollment (${earned[0].criteria}).`,
          created,
          'Achievement Engine'
        );
      }

      pushNotification({
        title: 'New Student Registered',
        message: `${created.fullName} (${created.studentId}) joined ${created.department}.`,
        type: 'success',
        linkTo: `/students/${created.id}`,
      });

      return created;
    },
    [pushActivity, pushNotification, settings.attendanceThreshold, settings.gpaWatchlistThreshold]
  );

  const updateStudent = useCallback(
    (id: string, patch: Partial<Student>, customEventTitle?: string) => {
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          const updated: Student = {
            ...s,
            ...patch,
            updatedAt: new Date().toISOString(),
          };
          if (patch.status && patch.status !== s.status) {
            pushActivity(
              'Status Changed',
              `${s.fullName} status changed to ${patch.status}`,
              `Previous status: ${s.status}.`,
              updated
            );
          } else {
            pushActivity(
              'Updated',
              customEventTitle || `${s.fullName} profile updated`,
              `Modified student academic or personal fields for ${s.studentId}.`,
              updated
            );
          }
          return updated;
        })
      );
    },
    [pushActivity]
  );

  const deleteStudent = useCallback(
    (id: string) => {
      setStudents((prev) => {
        const target = prev.find((s) => s.id === id);
        if (target) {
          pushActivity(
            'Deleted',
            `${target.fullName} removed from directory`,
            `Archived student ID ${target.studentId} (${target.department}).`,
            target
          );
          pushNotification({
            title: 'Record Deleted',
            message: `${target.fullName} (${target.studentId}) was removed from the directory.`,
            type: 'warning',
          });
        }
        return prev.filter((s) => s.id !== id);
      });
    },
    [pushActivity, pushNotification]
  );

  const bulkDeleteStudents = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      setStudents((prev) => prev.filter((s) => !idSet.has(s.id)));
      pushActivity(
        'Deleted',
        `Bulk deleted ${ids.length} student records`,
        `Removed ${ids.length} selected records via Directory bulk action.`
      );
    },
    [pushActivity]
  );

  const bulkUpdateStatus = useCallback(
    (ids: string[], status: StudentStatus) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      const now = new Date().toISOString();
      setStudents((prev) =>
        prev.map((s) => (idSet.has(s.id) ? { ...s, status, updatedAt: now } : s))
      );
      pushActivity(
        'Status Changed',
        `Bulk status set to ${status} (${ids.length} students)`,
        `Updated enrollment status across ${ids.length} selected records.`
      );
    },
    [pushActivity]
  );

  const bulkToggleWatchlist = useCallback(
    (ids: string[], watchlist: boolean) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      const now = new Date().toISOString();
      setStudents((prev) =>
        prev.map((s) =>
          idSet.has(s.id)
            ? {
                ...s,
                watchlist,
                watchlistReason: watchlist
                  ? s.watchlistReason || 'Flagged via Directory bulk watchlist action.'
                  : undefined,
                updatedAt: now,
              }
            : s
        )
      );
      pushActivity(
        'Watchlist Updated',
        `${watchlist ? 'Flagged' : 'Cleared'} ${ids.length} students on Watchlist`,
        `Watchlist state updated in batch mode.`
      );
    },
    [pushActivity]
  );

  const toggleWatchlist = useCallback(
    (id: string, reason?: string) => {
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          const next = !s.watchlist;
          pushActivity(
            'Watchlist Updated',
            `${s.fullName} ${next ? 'added to' : 'removed from'} Watchlist`,
            next ? reason || 'Flagged for advisor review.' : 'Cleared after advisor review.',
            s
          );
          if (next) {
            pushNotification({
              title: 'Watchlist Alert',
              message: `${s.fullName} was added to the advisor watchlist.`,
              type: 'alert',
              linkTo: `/students/${s.id}`,
            });
          }
          return {
            ...s,
            watchlist: next,
            watchlistReason: next ? reason || s.watchlistReason || 'Advisor review requested.' : undefined,
            updatedAt: new Date().toISOString(),
          };
        })
      );
    },
    [pushActivity, pushNotification]
  );

  const addStudentNote = useCallback(
    (studentId: string, noteInput: Omit<StudentNote, 'id' | 'createdAt'>) => {
      const note: StudentNote = {
        ...noteInput,
        id: `note-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          pushActivity(
            'Note Added',
            `Advisor note logged for ${s.fullName}`,
            `Category: ${note.category} — "${note.content.slice(0, 72)}${note.content.length > 72 ? '...' : ''}"`,
            s,
            note.author
          );
          return {
            ...s,
            notes: [note, ...s.notes],
            updatedAt: new Date().toISOString(),
          };
        })
      );
    },
    [pushActivity]
  );

  const deleteStudentNote = useCallback((studentId: string, noteId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, notes: s.notes.filter((n) => n.id !== noteId), updatedAt: new Date().toISOString() }
          : s
      )
    );
  }, []);

  const addSkillLog = useCallback(
    (studentId: string, skillName: string, newLevel: number, milestone: string) => {
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          const existingSkill = s.skills.find(
            (sk) => sk.name.toLowerCase() === skillName.toLowerCase()
          );
          const previousLevel = existingSkill ? existingSkill.level : 50;
          const delta = newLevel - previousLevel;
          const log: SkillLogEntry = {
            id: `sklog-${Date.now()}`,
            skillName,
            previousLevel,
            newLevel,
            milestone,
            date: new Date().toISOString().slice(0, 10),
          };
          const updatedSkills = existingSkill
            ? s.skills.map((sk) =>
                sk.name.toLowerCase() === skillName.toLowerCase()
                  ? { ...sk, level: newLevel, growthDelta: (sk.growthDelta ?? 0) + delta }
                  : sk
              )
            : [
                ...s.skills,
                { name: skillName, level: newLevel, category: 'Technical' as const, growthDelta: delta },
              ];

          pushActivity(
            'Updated',
            `${s.fullName} progressed in ${skillName}`,
            `${previousLevel} → ${newLevel} (${milestone})`,
            s
          );

          return {
            ...s,
            skills: updatedSkills,
            skillLogs: [log, ...s.skillLogs],
            updatedAt: new Date().toISOString(),
          };
        })
      );
    },
    [pushActivity]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleWidgetVisibility = useCallback((id: WidgetId) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)));
  }, []);

  const resetWidgets = useCallback(() => {
    setWidgets(DEFAULT_WIDGETS);
  }, []);

  const resetDemoData = useCallback(() => {
    setStudents(INITIAL_STUDENTS);
    setActivities(INITIAL_ACTIVITIES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(DEFAULT_SETTINGS);
    setWidgets(DEFAULT_WIDGETS);
  }, []);

  const clearAllData = useCallback(() => {
    setStudents([]);
    setActivities([]);
    setNotifications([]);
  }, []);

  const clearActivityLog = useCallback(() => {
    setActivities([]);
  }, []);

  return (
    <StudentContext.Provider
      value={{
        students,
        rankedStudents,
        activities,
        notifications,
        unreadCount,
        settings,
        widgets,
        addStudent,
        updateStudent,
        deleteStudent,
        bulkDeleteStudents,
        bulkUpdateStatus,
        bulkToggleWatchlist,
        toggleWatchlist,
        addStudentNote,
        deleteStudentNote,
        addSkillLog,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        updateSettings,
        toggleWidgetVisibility,
        resetWidgets,
        resetDemoData,
        clearAllData,
        clearActivityLog,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
};

export function useStudents() {
  const ctx = useContext(StudentContext);
  if (!ctx) throw new Error('useStudents must be used inside StudentProvider');
  return ctx;
}
