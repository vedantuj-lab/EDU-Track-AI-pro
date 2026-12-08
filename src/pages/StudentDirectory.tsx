import React, { useMemo, useState } from 'react';
import {
  flexRender,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table';
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  LegacyColumnDef,
  useLegacyTable,
} from '@tanstack/react-table/legacy';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Filter,
  Flag,
  GitCompare,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Avatar } from '../components/ui/Avatar';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { useStudents } from '../context/StudentContext';
import { DEPARTMENTS_COURSES } from '../data/seedData';
import { Department, Student, StudentStatus } from '../types/student';
import {
  calculateProductivityScore,
  exportStudentsToCSV,
  exportToJSON,
} from '../utils/calculations';

interface StudentDirectoryProps {
  onCompareStudents: (idA: string, idB: string) => void;
}

export const StudentDirectory: React.FC<StudentDirectoryProps> = ({
  onCompareStudents,
}) => {
  const {
    students,
    bulkDeleteStudents,
    bulkUpdateStatus,
    bulkToggleWatchlist,
    toggleWatchlist,
    deleteStudent,
    settings,
  } = useStudents();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [courseFilter, setCourseFilter] = useState<string>('All');
  const [genderFilter, setGenderFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [watchlistOnly, setWatchlistOnly] = useState<boolean>(
    searchParams.get('watchlist') === 'true'
  );
  const [minGpa, setMinGpa] = useState<number>(0);
  const [maxGpa, setMaxGpa] = useState<number>(4.0);
  const [minAttendance, setMinAttendance] = useState<number>(0);
  const [maxAttendance, setMaxAttendance] = useState<number>(100);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const allCourses = useMemo(() => {
    const set = new Set<string>();
    Object.values(DEPARTMENTS_COURSES).forEach((list) => list.forEach((c) => set.add(c)));
    students.forEach((s) => set.add(s.course));
    return Array.from(set).sort();
  }, [students]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (deptFilter !== 'All' && s.department !== deptFilter) return false;
      if (courseFilter !== 'All' && s.course !== courseFilter) return false;
      if (genderFilter !== 'All' && s.gender !== genderFilter) return false;
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (watchlistOnly && !s.watchlist) return false;
      if (s.gpa < minGpa || s.gpa > maxGpa) return false;
      if (s.attendance < minAttendance || s.attendance > maxAttendance) return false;

      if (q) {
        const hay = `${s.fullName} ${s.studentId} ${s.email} ${s.department} ${s.course} ${s.skills
          .map((sk) => sk.name)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    attendanceRangeValid(minAttendance, maxAttendance),
    courseFilter,
    deptFilter,
    genderFilter,
    maxAttendance,
    maxGpa,
    minAttendance,
    minGpa,
    search,
    statusFilter,
    students,
    watchlistOnly,
  ]);

  function attendanceRangeValid(a: number, b: number) {
    return `${a}-${b}`;
  }

  const columns = useMemo<LegacyColumnDef<Student>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all visible rows"
            checked={table.getIsAllPageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            className="h-4 w-4 rounded border-slate-300 dark:border-white/20 accent-violet-600 cursor-pointer"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select ${row.original.fullName}`}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
            className="h-4 w-4 rounded border-slate-300 dark:border-white/20 accent-violet-600 cursor-pointer"
          />
        ),
      },
      {
        accessorKey: 'fullName',
        header: 'Student',
        cell: ({ row }) => {
          const s = row.original;
          return (
            <div className="flex items-center gap-3 min-w-[200px]">
              <Avatar src={s.avatarUrl} name={s.fullName} size="sm" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {s.fullName}
                  </span>
                  {s.watchlist && (
                    <Flag
                      className="h-3.5 w-3.5 text-amber-500 shrink-0"
                      aria-label="Watchlist flagged"
                    />
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                  {s.studentId} · {s.email}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'department',
        header: 'Department & Course',
        cell: ({ row }) => (
          <div className="min-w-[170px]">
            <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
              {row.original.department}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[210px]">
              {row.original.course} · Yr {row.original.year}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusIndicator status={row.original.status} />,
      },
      {
        accessorKey: 'gpa',
        header: 'GPA',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
            {row.original.gpa.toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: 'attendance',
        header: 'Attendance',
        cell: ({ row }) => {
          const att = row.original.attendance;
          return (
            <div className="w-24">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span
                  className={
                    att < settings.attendanceThreshold
                      ? 'text-rose-500 font-semibold'
                      : 'text-slate-700 dark:text-slate-200'
                  }
                >
                  {att}%
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    att < settings.attendanceThreshold
                      ? 'bg-rose-500'
                      : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                  }`}
                  style={{ width: `${att}%` }}
                />
              </div>
            </div>
          );
        },
      },
      {
        id: 'productivity',
        header: 'Productivity',
        accessorFn: (row) => calculateProductivityScore(row),
        cell: ({ getValue }) => {
          const score = getValue<number>();
          return (
            <span className="font-mono text-xs font-semibold text-violet-600 dark:text-cyan-400 tabular-nums">
              {score}%
            </span>
          );
        },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const s = row.original;
          return (
            <div
              className="flex items-center justify-end gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  toggleWatchlist(s.id);
                  toast.info(
                    s.watchlist
                      ? `${s.fullName} removed from Watchlist.`
                      : `${s.fullName} added to Watchlist.`
                  );
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  s.watchlist
                    ? 'text-amber-500 bg-amber-500/10'
                    : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
                title={s.watchlist ? 'Remove from Watchlist' : 'Flag on Watchlist'}
              >
                <Flag className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate(`/students/${s.id}`)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-violet-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                title="Open Profile"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTargetId(s.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                title="Delete Student"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        },
      },
    ],
    [navigate, settings.attendanceThreshold, toggleWatchlist]
  );

  const table = useLegacyTable({
    data: filteredData,
    columns,
    getRowId: (row) => row.id,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 8 } },
  });

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);
  const selectedStudents = students.filter((s) => selectedIds.includes(s.id));

  const resetFilters = () => {
    setSearch('');
    setDeptFilter('All');
    setCourseFilter('All');
    setGenderFilter('All');
    setStatusFilter('All');
    setWatchlistOnly(false);
    setMinGpa(0);
    setMaxGpa(4.0);
    setMinAttendance(0);
    setMaxAttendance(100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-600 dark:text-cyan-400">
            Student Operations
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
            Student Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Showing {filteredData.length} of {students.length} enrolled records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              exportStudentsToCSV(filteredData, 'edutrack-directory.csv');
              toast.success('Exported filtered directory to CSV.');
            }}
            className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:border-cyan-500/40 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportToJSON(filteredData, 'edutrack-directory.json');
              toast.success('Exported filtered directory to JSON.');
            }}
            className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:border-violet-500/40 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="h-10 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>New Student</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="aurora-panel rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, Student ID, email, course, or skill..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setWatchlistOnly((w) => !w)}
              className={`h-10 px-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                watchlistOnly
                  ? 'border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Watchlist</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFilters((f) => !f)}
              className={`h-10 px-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                showFilters
                  ? 'border-violet-500/50 bg-violet-500/10 text-violet-600 dark:text-violet-300'
                  : 'border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Expandable Filter Matrix */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Department
                  </label>
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
                  >
                    <option value="All">All Departments</option>
                    {(Object.keys(DEPARTMENTS_COURSES) as Department[]).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Course
                  </label>
                  <select
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
                  >
                    <option value="All">All Courses</option>
                    {allCourses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Gender
                  </label>
                  <select
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
                  >
                    <option value="All">All Genders</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Probation">Probation</option>
                    <option value="Graduated">Graduated</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1 font-mono">
                    GPA Range ({minGpa.toFixed(1)} – {maxGpa.toFixed(1)})
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="4"
                      value={minGpa}
                      onChange={(e) => setMinGpa(Number(e.target.value))}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                    />
                    <span className="text-slate-400">–</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="4"
                      value={maxGpa}
                      onChange={(e) => setMaxGpa(Number(e.target.value))}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1 font-mono">
                    Attendance % ({minAttendance}% – {maxAttendance}%)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={minAttendance}
                      onChange={(e) => setMinAttendance(Number(e.target.value))}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                    />
                    <span className="text-slate-400">–</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={maxAttendance}
                      onChange={(e) => setMaxAttendance(Number(e.target.value))}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 flex items-end justify-end">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="h-9 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-violet-500 flex items-center gap-1.5"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Reset all filters</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="aurora-panel aurora-gradient-border rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-900 dark:text-white font-mono">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={() => setRowSelection({})}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white"
              >
                Clear
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedIds.length === 2 && (
                <button
                  type="button"
                  onClick={() => onCompareStudents(selectedIds[0], selectedIds[1])}
                  className="h-8 px-3 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5"
                >
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>Compare 2 Selected</span>
                </button>
              )}

              <select
                aria-label="Bulk update status"
                defaultValue=""
                onChange={(e) => {
                  const val = e.target.value as StudentStatus;
                  if (!val) return;
                  bulkUpdateStatus(selectedIds, val);
                  toast.success(`Updated status to ${val} for ${selectedIds.length} students.`);
                  setRowSelection({});
                  e.target.value = '';
                }}
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] text-xs"
              >
                <option value="" disabled>
                  Set Status...
                </option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Probation">Probation</option>
                <option value="Graduated">Graduated</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  bulkToggleWatchlist(selectedIds, true);
                  toast.info(`Flagged ${selectedIds.length} students on Watchlist.`);
                  setRowSelection({});
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-medium hover:border-amber-500/40"
              >
                Flag Watchlist
              </button>

              <button
                type="button"
                onClick={() => {
                  exportStudentsToCSV(selectedStudents, 'edutrack-selected.csv');
                  toast.success(`Exported ${selectedStudents.length} selected records.`);
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-medium hover:border-cyan-500/40"
              >
                Export Selected
              </button>

              <button
                type="button"
                onClick={() => setConfirmBulkDelete(true)}
                className="h-8 px-3 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-semibold"
              >
                Delete Selected
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TanStack Table */}
      <div className="aurora-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.02]"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    return (
                      <th
                        key={header.id}
                        className="px-4 py-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide whitespace-nowrap"
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <ArrowUpDown className="h-3 w-3 opacity-60" />
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-16 text-center">
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      No matching students found
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Try adjusting your filters or enroll a new student record.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-medium hover:border-violet-500/40"
                    >
                      Clear Filters
                    </button>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => navigate(`/students/${row.original.id}`)}
                    className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03] ${
                      row.getIsSelected() ? 'bg-violet-500/[0.06]' : ''
                    }`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={`px-4 ${settings.compactTables ? 'py-2.5' : 'py-3.5'}`}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="px-4 py-3 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              className="h-8 px-2 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1428] font-mono text-xs"
            >
              {[5, 8, 12, 20].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono tabular-nums">
              Page {table.getState().pagination.pageIndex + 1} of{' '}
              {Math.max(1, table.getPageCount())}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="h-8 w-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center disabled:opacity-40 hover:border-violet-500/40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="h-8 w-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center disabled:opacity-40 hover:border-violet-500/40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Delete Single Modal */}
      <AnimatePresence>
        {(deleteTargetId || confirmBulkDelete) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11172D] p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3 text-rose-500 mb-3">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  {confirmBulkDelete
                    ? `Delete ${selectedIds.length} Student Records?`
                    : 'Delete Student Record?'}
                </h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                This action removes the selected student record(s) from LocalStorage and logs the deletion in the Activity Center.
              </p>
              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteTargetId(null);
                    setConfirmBulkDelete(false);
                  }}
                  className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmBulkDelete) {
                      bulkDeleteStudents(selectedIds);
                      toast.success(`Deleted ${selectedIds.length} students.`);
                      setRowSelection({});
                      setConfirmBulkDelete(false);
                    } else if (deleteTargetId) {
                      deleteStudent(deleteTargetId);
                      toast.success('Student record deleted.');
                      setDeleteTargetId(null);
                    }
                  }}
                  className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
