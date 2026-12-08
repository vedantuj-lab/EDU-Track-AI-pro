import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Command,
  Compass,
  Download,
  FileSpreadsheet,
  Flag,
  GitCompare,
  GraduationCap,
  Layers,
  Lock,
  Menu,
  Play,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PRESET_PORTRAITS } from '../data/seedData';

/* -------------------------------------------------------------------------- */
/* Scroll-Triggered Counter                                                   */
/* -------------------------------------------------------------------------- */

interface ScrollCounterProps {
  target: number;
  suffix?: string;
  label: string;
  detail: string;
}

const ScrollCounter: React.FC<ScrollCounterProps> = ({
  target,
  suffix = '',
  label,
  detail,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf: number;
    const duration = 1100;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setCount(target);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  const formatted =
    target >= 1000000
      ? `${(count / 1000000).toFixed(count >= target ? 0 : 1)}M`
      : count.toLocaleString();

  return (
    <div
      ref={ref}
      className="p-6 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl text-center sm:text-left"
    >
      <div className="text-3xl sm:text-4xl font-display font-bold text-white font-mono tabular-nums tracking-tight">
        {formatted}
        <span className="text-[#14B8A6]">{suffix}</span>
      </div>
      <div className="mt-2 text-sm font-semibold text-slate-200">{label}</div>
      <div className="mt-1 text-xs text-slate-400">{detail}</div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Sample Data for Interactive Showcase & Analytics Previews                  */
/* -------------------------------------------------------------------------- */

const HERO_CHART_DATA = [
  { month: 'Jul', attendance: 91, gpa: 86 },
  { month: 'Aug', attendance: 93, gpa: 88 },
  { month: 'Sep', attendance: 94, gpa: 90 },
  { month: 'Oct', attendance: 95, gpa: 92 },
  { month: 'Nov', attendance: 96, gpa: 94 },
  { month: 'Dec', attendance: 97, gpa: 95 },
];

const REGISTRATION_TREND_DATA = [
  { month: 'Jul', applications: 410, enrolled: 290 },
  { month: 'Aug', applications: 680, enrolled: 520 },
  { month: 'Sep', applications: 540, enrolled: 430 },
  { month: 'Oct', applications: 620, enrolled: 495 },
  { month: 'Nov', applications: 790, enrolled: 640 },
  { month: 'Dec', applications: 860, enrolled: 710 },
];

const ATTENDANCE_TREND_DATA = [
  { week: 'W1', campus: 92.4, honors: 96.8 },
  { week: 'W2', campus: 93.1, honors: 97.2 },
  { week: 'W3', campus: 91.8, honors: 96.5 },
  { week: 'W4', campus: 94.2, honors: 97.9 },
  { week: 'W5', campus: 95.0, honors: 98.1 },
  { week: 'W6', campus: 95.6, honors: 98.4 },
];

const GPA_GROWTH_DATA = [
  { term: 'Fall 24', gpa: 3.38 },
  { term: 'Spr 25', gpa: 3.46 },
  { term: 'Sum 25', gpa: 3.52 },
  { term: 'Fall 25', gpa: 3.61 },
  { term: 'Spr 26', gpa: 3.69 },
  { term: 'Fall 26', gpa: 3.76 },
];

const DEPT_DISTRIBUTION_DATA = [
  { name: 'Computer Science', value: 38, color: '#8B5CF6' },
  { name: 'Data Science & AI', value: 26, color: '#14B8A6' },
  { name: 'Electrical Eng', value: 18, color: '#F472B6' },
  { name: 'Design & Quant', value: 18, color: '#FACC15' },
];

const CORE_FEATURES = [
  {
    title: 'Smart Registration',
    description:
      'Auto-generated student IDs, duplicate email prevention, age verification, and skill mapping in one guided flow.',
    icon: UserPlus,
    glow: 'group-hover:shadow-[0_0_30px_rgba(139,92,246,0.22)]',
    accent: 'text-[#8B5CF6]',
  },
  {
    title: 'Performance Tracking',
    description:
      'Continuous semester tracking across GPA, coursework delivery, project output, and weighted productivity scores.',
    icon: TrendingUp,
    glow: 'group-hover:shadow-[0_0_30px_rgba(20,184,166,0.22)]',
    accent: 'text-[#14B8A6]',
  },
  {
    title: 'Attendance Monitoring',
    description:
      'Spot sudden drops below institutional thresholds early and route students to advisor outreach workflows.',
    icon: UserCheck,
    glow: 'group-hover:shadow-[0_0_30px_rgba(244,114,182,0.22)]',
    accent: 'text-[#F472B6]',
  },
  {
    title: 'Student Analytics',
    description:
      'Interactive cohort charts across departments, GPA bands, demographics, and skill distributions.',
    icon: BarChart3,
    glow: 'group-hover:shadow-[0_0_30px_rgba(250,204,21,0.18)]',
    accent: 'text-[#FACC15]',
  },
  {
    title: 'Achievement System',
    description:
      'Automated academic milestone badges unlocked dynamically from real attendance, GPA, and capstone performance.',
    icon: Award,
    glow: 'group-hover:shadow-[0_0_30px_rgba(139,92,246,0.22)]',
    accent: 'text-[#8B5CF6]',
  },
  {
    title: 'AI Insights',
    description:
      'Automated anomaly detection highlighting at-risk cohorts, department momentum, and top-performing scholars.',
    icon: Sparkles,
    glow: 'group-hover:shadow-[0_0_30px_rgba(20,184,166,0.22)]',
    accent: 'text-[#14B8A6]',
  },
  {
    title: 'Reports',
    description:
      'Structured Student, Department, and Performance reports formatted cleanly for board reviews and accreditation.',
    icon: FileSpreadsheet,
    glow: 'group-hover:shadow-[0_0_30px_rgba(244,114,182,0.22)]',
    accent: 'text-[#F472B6]',
  },
  {
    title: 'Data Export',
    description:
      'One-click CSV, JSON, and print-ready PDF exports across filtered directory cohorts or full institutional backups.',
    icon: Download,
    glow: 'group-hover:shadow-[0_0_30px_rgba(250,204,21,0.18)]',
    accent: 'text-[#FACC15]',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Registration & Identity Provisioning',
    detail:
      'Validated intake assigns unique EDU IDs, verifies guardian contacts, and captures initial technical skills.',
    metric: 'Avg intake: 90 seconds',
  },
  {
    step: '02',
    title: 'Attendance & Coursework Telemetry',
    detail:
      'Weekly attendance, lab participation, and assignment velocity sync into a single longitudinal student timeline.',
    metric: 'Real-time threshold alerts',
  },
  {
    step: '03',
    title: 'Skill Matrix & Badge Progression',
    detail:
      'Advisors and faculty log project milestones as students unlock verified academic and coding badges.',
    metric: '6 automated badge tracks',
  },
  {
    step: '04',
    title: 'AI Risk Analysis & Recommendations',
    detail:
      'Detects attendance anomalies early and surfaces tailored electives, certifications, and competency focus areas.',
    metric: 'Early intervention ready',
  },
  {
    step: '05',
    title: 'Placement Readiness & Graduation',
    detail:
      'Ranks graduating scholars by weighted productivity index and exports verified portfolio dossiers.',
    metric: 'Audit-ready reports',
  },
];

const AI_INSIGHT_CARDS = [
  {
    title: 'GPA Forecasting',
    badge: 'Predictive Model',
    metric: '3.78 projected',
    summary:
      'Tracks rolling assignment completion and midterm trends to project end-of-term GPA bands three weeks before finals.',
    accent: 'from-[#8B5CF6]/30 to-[#8B5CF6]/5',
    dotColor: 'text-[#8B5CF6]',
  },
  {
    title: 'Attendance Alerts',
    badge: 'Threshold Monitor',
    metric: '-14% variance',
    summary:
      'Flags students drifting below your configured campus threshold and queues immediate advisor check-in reminders.',
    accent: 'from-[#F472B6]/30 to-[#F472B6]/5',
    dotColor: 'text-[#F472B6]',
  },
  {
    title: 'Student Risk Analysis',
    badge: 'Watchlist Engine',
    metric: '98% precision',
    summary:
      'Combines attendance dips, missed submissions, and GPA velocity into an actionable advisor priority queue.',
    accent: 'from-[#FACC15]/25 to-[#FACC15]/5',
    dotColor: 'text-[#FACC15]',
  },
  {
    title: 'Department Performance',
    badge: 'Faculty Benchmark',
    metric: 'Data Science +9%',
    summary:
      'Compares cross-faculty engagement, capstone participation, and honors retention across academic terms.',
    accent: 'from-[#14B8A6]/30 to-[#14B8A6]/5',
    dotColor: 'text-[#14B8A6]',
  },
  {
    title: 'Skill Gap Insights',
    badge: 'Curriculum Signal',
    metric: '+12 pts velocity',
    summary:
      'Identifies cohort skill shortages across Distributed Systems, MLOps, and HCI to guide elective planning.',
    accent: 'from-[#8B5CF6]/30 via-[#14B8A6]/20 to-transparent',
    dotColor: 'text-[#14B8A6]',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Moving 4,200 engineering undergraduates onto EduTrack Pro AI cut our semester registration reconciliation from nine days to forty minutes.',
    name: 'Dr. Kavita Subramanian',
    role: 'Dean of Academic Operations · Westbridge Institute',
    metric: '94% faster intake audits',
    avatar: PRESET_PORTRAITS[0],
  },
  {
    quote:
      'The watchlist engine caught attendance drift in our sophomore AI cohort six weeks earlier than midterm grades ever could.',
    name: 'Prof. Marcus Chen',
    role: 'Chair of Computer Science · Northstar Polytechnic',
    metric: '+18% retention lift',
    avatar: PRESET_PORTRAITS[1],
  },
  {
    quote:
      'Our accreditation committee uses the Department and Performance exports directly—clean tabular metrics without manual spreadsheet cleanup.',
    name: 'Dr. Amara Nwosu',
    role: 'Provost of Student Success · Aurelia University',
    metric: '12 hrs saved weekly',
    avatar: PRESET_PORTRAITS[2],
  },
];

const PREMIUM_GRID_ITEMS = [
  { title: 'Command Palette (⌘K)', desc: 'Jump to any student dossier, filter, or export without touching the mouse.', icon: Command },
  { title: 'Side-by-Side Comparison', desc: 'Overlay two student competency radars and GPA trajectories instantly.', icon: GitCompare },
  { title: 'Automated Watchlist', desc: 'Threshold-driven flagging for attendance drops and academic probation.', icon: Flag },
  { title: 'Smart Ranking Index', desc: 'Weighted scoring across GPA, attendance, assignments, and projects.', icon: TrendingUp },
  { title: 'TanStack Data Grid', desc: 'Multi-column sort, range filters, pagination, and batch operations.', icon: Layers },
  { title: 'Skill Growth Timeline', desc: 'Track verified project milestones and proficiency deltas each semester.', icon: Zap },
  { title: 'Audit Activity Stream', desc: 'Chronological record of every enrollment, status change, and note.', icon: Activity },
  { title: 'Print-Ready PDF Reports', desc: 'Clean institutional layouts formatted for print and archival.', icon: FileSpreadsheet },
  { title: 'Dual Aurora Themes', desc: 'Switch smoothly between Aurora Infinity Dark and Aurora Light.', icon: Sliders },
  { title: 'Advisor Notes Vault', desc: 'Categorized academic, career, and advising logs attached to profiles.', icon: BookOpen },
  { title: 'Zod Intake Validation', desc: 'Prevents duplicate emails, invalid URLs, and underage entries at intake.', icon: ShieldCheck },
  { title: 'Zero-Latency Local Cache', desc: 'Instant filtering and chart recalculation directly in the browser.', icon: Lock },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showcaseTab, setShowcaseTab] = useState<'dashboard' | 'profiles' | 'registration' | 'analytics'>('dashboard');
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [heroTab, setHeroTab] = useState<'overview' | 'watchlist'>('overview');
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');

  const { scrollY } = useScroll();
  const orbTopY = useTransform(scrollY, [0, 800], [0, 110]);
  const orbBottomY = useTransform(scrollY, [0, 1200], [0, -90]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 relative overflow-x-clip selection:bg-[#8B5CF6]/40 selection:text-white">
      {/* Parallax Aurora Infinity Ambient Background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <motion.div
          style={{ y: orbTopY }}
          className="absolute -top-48 -left-32 h-[560px] w-[560px] rounded-full bg-[#8B5CF6]/20 blur-[140px]"
        />
        <motion.div
          style={{ y: orbBottomY }}
          className="absolute top-[28%] -right-40 h-[520px] w-[520px] rounded-full bg-[#14B8A6]/16 blur-[140px]"
        />
        <div className="absolute bottom-[-180px] left-1/3 h-[480px] w-[480px] rounded-full bg-[#F472B6]/12 blur-[140px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      {/* 1. STICKY NAVBAR */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#050816]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#6D28D9] to-[#14B8A6] flex items-center justify-center text-white shadow-lg shadow-[#8B5CF6]/30">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-display font-bold text-base tracking-tight text-white">
              EduTrack Pro AI
            </span>
          </button>

          {/* Zone 2: 5 Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('analytics')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              About
            </button>
          </nav>

          {/* Zone 3: Sign In + Get Started */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6] hover:opacity-95 text-white text-xs font-semibold shadow-md shadow-[#8B5CF6]/25 transition-all whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden h-10 w-10 rounded-xl border border-white/10 flex items-center justify-center text-slate-200"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="md:hidden border-b border-white/10 bg-[#050816]/95 backdrop-blur-xl px-4 py-4 space-y-2"
            >
              {[
                { label: 'Features', action: () => scrollToSection('features') },
                { label: 'Analytics', action: () => scrollToSection('analytics') },
                { label: 'Dashboard', action: () => navigate('/dashboard') },
                { label: 'Pricing', action: () => scrollToSection('pricing') },
                { label: 'About', action: () => scrollToSection('about') },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/[0.05]"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="flex-1 h-10 rounded-xl border border-white/15 text-xs font-semibold text-white"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="flex-1 h-10 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6] text-xs font-semibold text-white"
                >
                  Get Started
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        {/* 2. HERO SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs font-medium tracking-wide text-[#14B8A6]">
                Academic Operations Platform · Aurora Infinity Release
              </p>

              <h1
                className="font-display font-bold text-white tracking-tight leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)', textWrap: 'balance' }}
              >
                Manage Students Smarter with{' '}
                <span className="bg-gradient-to-r from-[#8B5CF6] via-[#F472B6] to-[#14B8A6] bg-clip-text text-transparent">
                  AI-Powered Insights
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Track registrations, attendance, academic performance, student achievements, reports, and analytics in one intelligent platform.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="h-12 px-6 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6] hover:opacity-95 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-[#8B5CF6]/30 transition-all whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="h-12 px-6 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Play className="h-4 w-4 text-[#FACC15]" />
                  <span>Watch Demo</span>
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
                <span>Role-ready workflows</span>
                <span aria-hidden="true">·</span>
                <span>CSV, JSON & PDF exports</span>
                <span aria-hidden="true">·</span>
                <span>Instant local & offline preview</span>
              </div>
            </motion.div>

            {/* Hero Right: Interactive Dashboard Preview + Floating Glass Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              {/* Main Interactive Dashboard Preview */}
              <div className="rounded-2xl border border-white/15 bg-[#0C1226]/90 backdrop-blur-2xl p-5 shadow-2xl shadow-[#8B5CF6]/15">
                {/* Preview Top Controls */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                    <Compass className="h-4 w-4 text-[#8B5CF6]" />
                    <span>Aurelia Institute · Fall 2026</span>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.05] border border-white/10">
                    <button
                      type="button"
                      onClick={() => setHeroTab('overview')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        heroTab === 'overview'
                          ? 'bg-[#8B5CF6] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Overview
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroTab('watchlist')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        heroTab === 'watchlist'
                          ? 'bg-[#F472B6] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Risk Monitor
                    </button>
                  </div>
                </div>

                {/* KPI Mini Cards */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="p-3 rounded-xl border border-white/10 bg-white/[0.03]">
                    <div className="text-[11px] text-slate-400">Active Cohort</div>
                    <div className="text-lg font-mono font-bold text-white mt-0.5 tabular-nums">
                      {heroTab === 'overview' ? '1,482' : '24 flagged'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-white/10 bg-white/[0.03]">
                    <div className="text-[11px] text-slate-400">Avg Attendance</div>
                    <div className="text-lg font-mono font-bold text-[#14B8A6] mt-0.5 tabular-nums">
                      {heroTab === 'overview' ? '94.8%' : '71.2%'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-white/10 bg-white/[0.03]">
                    <div className="text-[11px] text-slate-400">Mean GPA</div>
                    <div className="text-lg font-mono font-bold text-[#FACC15] mt-0.5 tabular-nums">
                      {heroTab === 'overview' ? '3.74' : '2.68'}
                    </div>
                  </div>
                </div>

                {/* Mini Recharts Chart */}
                <div className="mt-4 h-[160px] w-full rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={HERO_CHART_DATA} margin={{ top: 4, right: 6, left: -26, bottom: 0 }}>
                      <defs>
                        <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                      <XAxis dataKey="month" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis domain={[75, 100]} stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                      <Area
                        type="monotone"
                        dataKey={heroTab === 'overview' ? 'attendance' : 'gpa'}
                        stroke={heroTab === 'overview' ? '#14B8A6' : '#F472B6'}
                        strokeWidth={2.2}
                        fill="url(#heroGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Student List + Activity Timeline Split */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  <div className="p-3 rounded-xl border border-white/10 bg-white/[0.02] space-y-2.5">
                    <div className="text-[11px] font-semibold text-slate-300">
                      Top Ranked Scholars
                    </div>
                    {[
                      { name: 'Ananya Deshmukh', meta: 'CS · 3.94 GPA', img: PRESET_PORTRAITS[0] },
                      { name: 'Amara Okafor', meta: 'AI · 3.91 GPA', img: PRESET_PORTRAITS[2] },
                    ].map((st) => (
                      <div key={st.name} className="flex items-center gap-2.5">
                        <img
                          src={st.img}
                          alt={st.name}
                          referrerPolicy="no-referrer"
                          className="h-7 w-7 rounded-lg object-cover border border-white/15"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">{st.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">{st.meta}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl border border-white/10 bg-white/[0.02] space-y-2.5">
                    <div className="text-[11px] font-semibold text-slate-300">
                      Recent Activity Stream
                    </div>
                    <div className="text-[11px] text-slate-300 leading-snug">
                      <span className="text-[#14B8A6] font-medium">Badge Earned:</span>{' '}
                      Top Performer unlocked by Ananya D.
                    </div>
                    <div className="text-[11px] text-slate-400 leading-snug">
                      <span className="text-[#F472B6] font-medium">Watchlist:</span>{' '}
                      Attendance alert queued for CS-204.
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Glass Card 1 */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl border border-white/15 bg-[#0F172A]/90 backdrop-blur-xl shadow-xl absolute -left-8 -bottom-5"
              >
                <div className="h-9 w-9 rounded-xl bg-[#14B8A6]/20 text-[#14B8A6] flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">AI Anomaly Alert</div>
                  <div className="text-[11px] text-slate-400">2 students flagged before midterms</div>
                </div>
              </motion.div>

              {/* Floating Glass Card 2 */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl border border-white/15 bg-[#0F172A]/90 backdrop-blur-xl shadow-xl absolute -right-5 -top-6"
              >
                <div className="h-9 w-9 rounded-xl bg-[#FACC15]/20 text-[#FACC15] flex items-center justify-center">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Placement Readiness</div>
                  <div className="text-[11px] font-mono text-[#14B8A6] tabular-nums">92% cohort index</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* 3. LIVE STATISTICS */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-y border-white/10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <ScrollCounter
              target={15000}
              suffix="+"
              label="Students"
              detail="Active student profiles tracked across faculties"
            />
            <ScrollCounter
              target={120}
              suffix="+"
              label="Institutions"
              detail="Universities, polytechnics, and engineering schools"
            />
            <ScrollCounter
              target={98}
              suffix="%"
              label="Accuracy"
              detail="Early risk & attendance variance detection precision"
            />
            <ScrollCounter
              target={1000000}
              suffix="+"
              label="Records Managed"
              detail="Attendance logs, GPAs, skill evaluations, and notes"
            />
          </div>
        </section>

        {/* 4. FEATURES SECTION */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#8B5CF6]">Core Platform Architecture</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              Eight integrated modules built for university registrars and deans
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Replace disconnected spreadsheets and legacy ERPs with one unified operational workspace.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CORE_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  whileHover={{ y: -4 }}
                  className={`group rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5 transition-all hover:border-white/25 ${feat.glow}`}
                >
                  <div className="h-10 w-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                    <Icon className={`h-5 w-5 ${feat.accent}`} />
                  </div>
                  <h3 className="mt-4 text-base font-display font-semibold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 5. INTERACTIVE PRODUCT SHOWCASE */}
        <section id="dashboard" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#14B8A6]">Interactive Product Showcase</p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
                Explore every workspace view before launching
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl border border-white/10 bg-white/[0.04]">
              {(
                [
                  { id: 'dashboard', label: 'Dashboard' },
                  { id: 'profiles', label: 'Student Profiles' },
                  { id: 'registration', label: 'Registration' },
                  { id: 'analytics', label: 'Analytics' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setShowcaseTab(tab.id)}
                  className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    showcaseTab === tab.id ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {showcaseTab === tab.id && (
                    <motion.span
                      layoutId="showcase-pill"
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/15 bg-[#0A0F24]/90 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl">
            <AnimatePresence mode="wait">
              {showcaseTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="text-2xl font-display font-bold text-white">
                      Executive Academic Dashboard
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Monitor total enrollment, active status, 30-day intake velocity, mean GPA, attendance, and placement readiness with customizable workspace widgets.
                    </p>
                    <ul className="space-y-2 text-xs text-slate-300">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#14B8A6]" />
                        <span>Animated KPI cards with live LocalStorage recalculation</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#14B8A6]" />
                        <span>Toggleable AI insights and smart scholar ranking highlights</span>
                      </li>
                    </ul>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="mt-2 px-5 py-2.5 rounded-xl bg-white text-[#050816] text-xs font-bold inline-flex items-center gap-2 hover:bg-slate-100"
                    >
                      <span>Open Live Dashboard</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#050816]/80 p-5 space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { k: 'Total Students', v: '12' },
                        { k: 'Avg Attendance', v: '91.2%' },
                        { k: 'Mean GPA', v: '3.67' },
                        { k: 'Readiness', v: '89%' },
                      ].map((m) => (
                        <div key={m.k} className="p-3 rounded-xl border border-white/10 bg-white/[0.03]">
                          <div className="text-[11px] text-slate-400">{m.k}</div>
                          <div className="text-lg font-mono font-bold text-white mt-0.5 tabular-nums">
                            {m.v}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="h-[180px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={HERO_CHART_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                          <XAxis dataKey="month" stroke="#64748B" fontSize={11} />
                          <YAxis domain={[75, 100]} stroke="#64748B" fontSize={11} />
                          <Area type="monotone" dataKey="attendance" stroke="#14B8A6" fill="#14B8A6" fillOpacity={0.2} />
                          <Area type="monotone" dataKey="gpa" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </motion.div>
              )}

              {showcaseTab === 'profiles' && (
                <motion.div
                  key="profiles"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="text-2xl font-display font-bold text-white">
                      360° Student Dossiers & Skill Matrices
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Every student profile combines personal and guardian contacts, competency radar visualizations, earned badges, AI recommendations, and categorized advisor notes.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/students/stu-001')}
                      className="mt-2 px-5 py-2.5 rounded-xl bg-white text-[#050816] text-xs font-bold inline-flex items-center gap-2 hover:bg-slate-100"
                    >
                      <span>Inspect Sample Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#050816]/80 p-5 space-y-4">
                    <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={PRESET_PORTRAITS[0]}
                          alt="Ananya Deshmukh"
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 rounded-xl object-cover border border-white/15"
                        />
                        <div>
                          <div className="text-base font-display font-bold text-white">
                            Ananya Deshmukh
                          </div>
                          <div className="text-xs font-mono text-slate-400">
                            EDU-2026-1041 · Computer Science · Year 3
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-sm font-bold text-[#14B8A6]">Rank #1</div>
                        <div className="text-xs text-slate-400">96% Productivity</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { skill: 'TypeScript', score: 94 },
                        { skill: 'Distributed Systems', score: 90 },
                        { skill: 'System Architecture', score: 88 },
                        { skill: 'Team Leadership', score: 89 },
                      ].map((sk) => (
                        <div key={sk.skill} className="p-3 rounded-xl border border-white/10 bg-white/[0.02]">
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-slate-200">{sk.skill}</span>
                            <span className="font-mono text-[#8B5CF6]">{sk.score}/100</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6]"
                              style={{ width: `${sk.score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {showcaseTab === 'registration' && (
                <motion.div
                  key="registration"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="text-2xl font-display font-bold text-white">
                      Schema-Validated Student Intake
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Powered by React Hook Form and Zod: prevents duplicate email registration, validates guardian numbers and GitHub/LinkedIn URLs, and builds the initial skill profile at enrollment.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/register')}
                      className="mt-2 px-5 py-2.5 rounded-xl bg-white text-[#050816] text-xs font-bold inline-flex items-center gap-2 hover:bg-slate-100"
                    >
                      <span>Open Registration Form</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#050816]/80 p-5 grid grid-cols-2 gap-3 text-xs">
                    {[
                      { label: 'Student ID', val: 'EDU-2026-4812 (Auto)' },
                      { label: 'Department', val: 'Data Science & AI' },
                      { label: 'Email Check', val: 'Unique · Verified' },
                      { label: 'Age Guard', val: '≥ 16 years validated' },
                      { label: 'Guardian Contact', val: '+1 (415) 682-1102' },
                      { label: 'Initial Skills', val: 'PyTorch (88) · SQL (84)' },
                    ].map((field) => (
                      <div key={field.label} className="p-3 rounded-xl border border-white/10 bg-white/[0.03]">
                        <div className="text-slate-400 text-[11px]">{field.label}</div>
                        <div className="text-white font-mono mt-1">{field.val}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {showcaseTab === 'analytics' && (
                <motion.div
                  key="analytics"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="text-2xl font-display font-bold text-white">
                      Multi-Cohort Visual Intelligence
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Filter across departments and academic years to explore GPA brackets, attendance curves, enrollment velocity, and gender demographics in real time.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/analytics')}
                      className="mt-2 px-5 py-2.5 rounded-xl bg-white text-[#050816] text-xs font-bold inline-flex items-center gap-2 hover:bg-slate-100"
                    >
                      <span>Explore Live Analytics</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#050816]/80 p-5 h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={GPA_GROWTH_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="term" stroke="#64748B" fontSize={11} />
                        <YAxis domain={[3.0, 4.0]} stroke="#64748B" fontSize={11} />
                        <Bar dataKey="gpa" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* 6. STUDENT JOURNEY TIMELINE */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold text-[#F472B6]">End-to-End Student Lifecycle</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              From day-one registration to graduation honors
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {JOURNEY_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.28, delay: idx * 0.08 }}
                className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#14B8A6]">
                      {item.step}
                    </span>
                    {idx < JOURNEY_STEPS.length - 1 && (
                      <ArrowRight className="hidden md:block h-3.5 w-3.5 text-slate-600" />
                    )}
                  </div>
                  <h3 className="mt-3 text-sm font-display font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 text-[11px] font-mono text-[#FACC15]">
                  {item.metric}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 7. AI INSIGHTS SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#14B8A6]">AI Intelligence Layer</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              Proactive academic signals surfaced automatically
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {AI_INSIGHT_CARDS.map((card, idx) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                className={`rounded-2xl border border-white/15 bg-gradient-to-br ${card.accent} backdrop-blur-xl p-6 shadow-[0_0_40px_rgba(139,92,246,0.08)]`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-semibold ${card.dotColor}`}>{card.badge}</span>
                  <span className="text-xs font-mono font-bold text-white tabular-nums">
                    {card.metric}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-display font-bold text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{card.summary}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 8. ANALYTICS PREVIEW (4 RECHARTS) */}
        <section id="analytics" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#8B5CF6]">Live Analytics Preview</p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
                Cohort trends across every academic metric
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <span>Open Full Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5">
              <div className="text-sm font-display font-semibold text-white mb-1">
                Registration Trends
              </div>
              <div className="text-xs text-slate-400 mb-4">
                Applications vs completed enrollments
              </div>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REGISTRATION_TREND_DATA} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B1020',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="applications" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.22} />
                    <Area type="monotone" dataKey="enrolled" stroke="#14B8A6" fill="#14B8A6" fillOpacity={0.22} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5">
              <div className="text-sm font-display font-semibold text-white mb-1">
                Attendance Trends
              </div>
              <div className="text-xs text-slate-400 mb-4">
                Campus baseline vs honors cohort (%)
              </div>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ATTENDANCE_TREND_DATA} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="week" stroke="#94A3B8" fontSize={11} />
                    <YAxis domain={[88, 100]} stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B1020',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Line type="monotone" dataKey="campus" name="Campus Mean" stroke="#14B8A6" strokeWidth={2.2} />
                    <Line type="monotone" dataKey="honors" name="Honors Cohort" stroke="#F472B6" strokeWidth={2.2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5">
              <div className="text-sm font-display font-semibold text-white mb-1">
                GPA Growth
              </div>
              <div className="text-xs text-slate-400 mb-4">
                Multi-semester institutional GPA progression
              </div>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={GPA_GROWTH_DATA} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="term" stroke="#94A3B8" fontSize={11} />
                    <YAxis domain={[3.0, 4.0]} stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B1020',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="gpa" name="Mean GPA" fill="#FACC15" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5">
              <div className="text-sm font-display font-semibold text-white mb-1">
                Department Distribution
              </div>
              <div className="text-xs text-slate-400 mb-4">
                Enrollment share across primary academic faculties
              </div>
              <div className="h-[230px] grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={DEPT_DISTRIBUTION_DATA}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={4}
                    >
                      {DEPT_DISTRIBUTION_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B1020',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2.5 text-xs">
                  {DEPT_DISTRIBUTION_DATA.map((d) => (
                    <div key={d.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-slate-300">
                        <span
                          className="h-2.5 w-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: d.color }}
                        />
                        {d.name}
                      </span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {d.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. TESTIMONIALS & ABOUT */}
        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#F472B6]">Trusted by Academic Leaders</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              Built for universities replacing brittle administrative spreadsheets
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <motion.div
                key={t.name}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono font-semibold text-[#14B8A6]">
                    {t.metric}
                  </div>
                  <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                    “{t.quote}”
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-xl object-cover border border-white/15"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{t.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* PRICING SECTION (Linked from Navbar) */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#8B5CF6]">Institutional Licensing</p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
                Predictable plans scaled by cohort size
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl border border-white/10 bg-white/[0.04] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  billingCycle === 'annual' ? 'bg-[#8B5CF6] text-white' : 'text-slate-400'
                }`}
              >
                Annual (Save 20%)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  billingCycle === 'monthly' ? 'bg-[#8B5CF6] text-white' : 'text-slate-400'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'For Single Departments',
                price: billingCycle === 'annual' ? '$149' : '$189',
                cadence: '/ month',
                limit: 'Up to 1,500 active student dossiers',
                features: [
                  'Smart registration & Zod validation',
                  'TanStack directory + bulk CSV/JSON export',
                  'Automated badge & productivity scoring',
                ],
                featured: false,
              },
              {
                name: 'For Growing Campuses',
                price: billingCycle === 'annual' ? '$449' : '$549',
                cadence: '/ month',
                limit: 'Up to 15,000 active student dossiers',
                features: [
                  'Everything in Department plus AI Insights',
                  'Attendance anomaly watchlist automation',
                  'Side-by-side comparison & print PDF reports',
                ],
                featured: true,
              },
              {
                name: 'For University Systems',
                price: 'Custom',
                cadence: 'annual contract',
                limit: 'Unlimited multi-campus enrollment',
                features: [
                  'Dedicated institutional onboarding',
                  'Custom academic term & GPA rubric rules',
                  'Priority engineering SLA & compliance pack',
                ],
                featured: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 flex flex-col justify-between border ${
                  plan.featured
                    ? 'border-[#8B5CF6]/60 bg-gradient-to-b from-[#8B5CF6]/15 to-white/[0.03]'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold text-[#14B8A6]">{plan.name}</div>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-3xl font-display font-bold text-white font-mono">
                      {plan.price}
                    </span>
                    <span className="text-xs text-slate-400">{plan.cadence}</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-300 font-medium">{plan.limit}</div>

                  <ul className="mt-6 space-y-2.5 text-xs text-slate-300">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#14B8A6] shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className={`mt-7 w-full h-10 rounded-xl text-xs font-semibold transition-colors ${
                    plan.featured
                      ? 'bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6] text-white'
                      : 'border border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.1]'
                  }`}
                >
                  Start Free Workspace
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 10. PREMIUM FEATURE GRID (12 CARDS) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#FACC15]">Built for Daily Speed</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              Twelve operational details your registrars will notice immediately
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PREMIUM_GRID_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 hover:border-[#8B5CF6]/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#14B8A6] shrink-0" />
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 11. CALL TO ACTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="relative rounded-3xl border border-white/15 bg-gradient-to-r from-[#8B5CF6]/25 via-[#14B8A6]/15 to-[#F472B6]/20 p-10 sm:p-16 text-center overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2
                className="font-display font-bold text-white tracking-tight"
                style={{ fontSize: 'clamp(1.85rem, 3.5vw, 3rem)', textWrap: 'balance' }}
              >
                Ready to Transform Student Management?
              </h2>
              <p className="text-sm sm:text-base text-slate-200">
                Launch the live workspace with pre-seeded university records, AI insights, interactive Recharts analytics, and instant LocalStorage persistence.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="h-12 px-7 rounded-xl bg-white text-[#050816] hover:bg-slate-100 text-sm font-bold inline-flex items-center gap-2 shadow-xl transition-all"
                >
                  <span>Launch Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="h-12 px-6 rounded-xl border border-white/25 bg-white/[0.06] hover:bg-white/[0.12] text-white text-sm font-semibold transition-colors"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-white/10 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-white font-display font-semibold">
            <Building2 className="h-4 w-4 text-[#8B5CF6]" />
            <span>EduTrack Pro AI</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => navigate('/dashboard')} className="hover:text-white">
              Dashboard
            </button>
            <button type="button" onClick={() => navigate('/register')} className="hover:text-white">
              Registration
            </button>
            <button type="button" onClick={() => navigate('/analytics')} className="hover:text-white">
              Analytics
            </button>
            <button type="button" onClick={() => navigate('/login')} className="hover:text-white">
              Sign In
            </button>
          </div>
          <div>© {new Date().getFullYear()} EduTrack Pro AI</div>
        </div>
      </footer>

      {/* Watch Demo Modal */}
      <AnimatePresence>
        {demoModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
            onClick={() => setDemoModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0C1226] p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-5 w-5 text-[#14B8A6]" />
                  <h3 className="text-lg font-display font-bold text-white">
                    Interactive Platform Walkthrough
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                EduTrack Pro AI runs completely live in your browser with realistic university cohorts, instant LocalStorage persistence, and zero setup required. Jump directly into any module below:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'Executive Dashboard',
                    desc: 'Live KPIs, AI Insights Engine & widget customization',
                    to: '/dashboard',
                  },
                  {
                    title: 'Smart Registration',
                    desc: 'Zod-validated intake with duplicate email guard',
                    to: '/register',
                  },
                  {
                    title: 'Student Directory',
                    desc: 'TanStack grid, bulk actions & 2x comparison',
                    to: '/students',
                  },
                  {
                    title: 'Cohort Analytics',
                    desc: '6 Recharts charts & smart scholar leaderboard',
                    to: '/analytics',
                  },
                ].map((link) => (
                  <button
                    key={link.to}
                    type="button"
                    onClick={() => {
                      setDemoModalOpen(false);
                      navigate(link.to);
                    }}
                    className="p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:border-[#8B5CF6]/50 text-left transition-colors"
                  >
                    <div className="text-sm font-semibold text-white flex items-center justify-between">
                      <span>{link.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#14B8A6]" />
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{link.desc}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
