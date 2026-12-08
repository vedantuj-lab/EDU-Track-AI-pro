# EduTrack Pro AI – Next Generation Student Registration & Management Platform

A production-quality SaaS student management, academic analytics, and admissions intelligence platform built with React, TypeScript, Vite, and Tailwind CSS.

## Highlights

- **Aurora Infinity Landing Page (`/`)**: Sticky glassmorphism navbar, interactive hero dashboard preview with floating glass cards, scroll-triggered live statistics, core features grid, tab-based product showcase, student lifecycle timeline, glowing AI insight cards, live Recharts previews, testimonials, institutional pricing, and CTA.
- **Sign In Portal (`/login`)**: Validated institutional sign-in form with instant demo session access routing directly into the operational workspace.
- **Executive Dashboard (`/dashboard`)**: Animated KPI counters, customizable widget visibility, Recharts performance trends, AI Insights Engine, Smart Ranking highlights, recent registrations, and upcoming campus activities.
- **Smart Student Registration (`/register`)**: Powered by `react-hook-form` + `zod` with auto-generated Student IDs, duplicate email prevention, minimum age validation, URL/phone validation, photo upload, and an interactive skill matrix builder.
- **Student Directory (`/students`)**: Powered by `@tanstack/react-table` with live search, multi-column sorting, pagination, multi-criteria filters (department, course, gender, status, GPA & attendance ranges, watchlist), multi-row selection, bulk actions, side-by-side comparison, and CSV/JSON exports.
- **Student Profile (`/students/:id`)**: 360° student dossier featuring personal & guardian records, inline metric editing, skill matrix radar chart & growth logs, multi-metric performance tracker, auto-earned achievement badges, AI course/certification recommendations, timeline, and advisor notes.
- **Cohort Analytics (`/analytics`)**: Six interactive Recharts visualizations (Department Distribution, GPA Distribution, Student Growth, Attendance Trends, Gender Analysis, Skills Analysis), AI Insights Engine, and Smart Ranking Leaderboard.
- **Activity Center (`/activity`)**: Animated audit timeline tracking every enrollment, update, status change, watchlist flag, note, and achievement.
- **Reports Center (`/reports`)**: Student, Department, and Performance reports with CSV, JSON, and print-ready PDF exports.
- **Settings & Dual Theme (`/settings`)**: Persistent Aurora Dark / Aurora Light theme switcher, watchlist threshold configuration, widget toggles, and full JSON backup / demo reset controls.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: React Router DOM
- **Forms & Validation**: React Hook Form + Zod
- **Tables**: TanStack Table (`@tanstack/react-table`)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Notifications**: React Toastify
- **Icons**: Lucide React
- **Persistence**: Browser `localStorage`

## Project Structure

```text
src/
├── components/
│   ├── layout/          # AppShell, CommandPalette (Cmd+K), NotificationCenter
│   ├── modals/          # StudentCompareModal
│   └── ui/              # AnimatedCounter, Avatar, StatusIndicator
├── context/             # ThemeContext, StudentContext (LocalStorage store)
├── data/                # Realistic university seed dataset & course catalog
├── pages/
│   ├── LandingPage.tsx
│   ├── LoginPage.tsx
│   ├── Dashboard.tsx
│   ├── StudentRegistration.tsx
│   ├── StudentDirectory.tsx
│   ├── StudentProfile.tsx
│   ├── Analytics.tsx
│   ├── ActivityCenter.tsx
│   ├── Reports.tsx
│   └── Settings.tsx
├── types/               # Domain TypeScript types
└── utils/               # Productivity score, achievements, AI insights, exports
```

## Getting Started

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Type-check and lint
npm run lint

# Build for production
npm run build
```
