# EduTrack — Assignment & Review Dashboard

A responsive academic assignment management and submission review web application built with **React**, **React Router DOM**, **Vite**, and **Tailwind CSS**.

> **Architecture Note:** EduTrack is a **frontend-only single-page application**. Account selection is a role-based switcher for frontend demonstration (not real password authentication), and all application state is persisted locally in the browser via `localStorage` without a backend server. Student submissions are confirmed manually after uploading work to an external Google Drive link.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Prerequisites](#prerequisites)
5. [Installation & Local Setup](#installation--local-setup)
6. [Running Locally](#running-locally)
7. [Accounts & Roles](#accounts--roles)
8. [Routing & Session Security](#routing--session-security)
9. [Folder Structure](#folder-structure)
10. [Component Architecture](#component-architecture)
11. [Data Model & `localStorage` Keys](#data-model--localstorage-keys)
12. [Design Decisions & Limitations](#design-decisions--limitations)
13. [Deployment on Vercel](#deployment-on-vercel)

---

## Overview

EduTrack provides two role-tailored workspaces from a single responsive interface:

- **Student Workspace:** View assignments targeted to the active student, open external Google Drive folders, submit project links and summaries through a two-step validated workflow, and track overall completion progress.
- **Admin Workspace:** Create, edit, and delete assignments authored by the active Admin, assign them to all students or a selected cohort, monitor weighted class completion rates, and review individual student submissions.

---

## Features

### Student Features
- **Scoped Assignment Visibility:** Displays only assignments where the student's ID exists in `assignedStudentIds`.
- **Two-Step Submission Flow with Profile & Details:** Clicking **Yes, I have submitted** opens a validated **Submit Assignment Details** modal displaying read-only Student Profile (`Full Name`, `Email`, `Role`, `Student ID`) and Assignment metadata (`Title`, `Due Date`), requiring:
  - **GitHub Repository URL** (`http://` or `https://`)
  - **Live Project URL** (optional; validated if provided)
  - **Google Drive Submission URL** (`http://` or `https://`)
  - **Submission Description** (`30–500` characters with live character counter and whitespace trimming)
  After validation, a final confirmation step previews the entered details. Only clicking **Confirm Submission** saves the submission, timestamp, and profile snapshot, hides the submission button, and updates dashboard progress immediately.
- **Assignment Details View:** Dedicated `/student/assignments/:assignmentId` route displaying full instructions, external Drive link, submission timestamp, and submitted links/notes.
- **Progress Tracking:** Shows Total Assigned, Submitted, Not Submitted, and Overall Progress (`submittedCount / totalAssignedCount`) with safe zero-state handling (`0 of 0 submitted`).
- **Search, Filter & Sort:** Search by title, filter by `All`, `Not Submitted`, `Submitted`, or `Overdue`, and sort by due date or title.

### Admin Features
- **Strict Admin Isolation:** Each Admin can view, edit, delete, and review only assignments where `createdBy` matches their own user ID.
- **Assignment Creation & Editing:** Modal form with inline validation for title, description, due date, `http`/`https` Drive URL, and audience targeting (`All Students` or `Selected Students`).
- **Status Preservation on Edit:** Updating an assignment preserves existing submission and review records for retained students, initializes `not_submitted` for newly added students, and removes unassigned students.
- **Safe Deletion:** Requires explicit confirmation before deleting an assignment and its submission records.
- **Admin Submission Review & Grading:**
  - Dedicated **Submission Review** section on `/admin` (with `All Students`, `Pending Review`, `Reviewed`, and `Not Submitted` filters) and per-assignment review view at `/admin/assignments/:assignmentId/review`.
  - **View Submission** modal showing student profile details, assignment metadata, clickable **Open** links (`GitHub`, `Live Site` or graceful `Not provided`, `Drive`), submission description, timestamps, and a persisted **Mark as Reviewed** action (`Pending Review` → `Reviewed`).

### Platform & Quality Capabilities
- **Responsive Design:** Adapts across mobile, tablet, and desktop viewports with zero horizontal overflow (tables automatically switch to stacked cards on smaller screens).
- **Light & Dark Theme:** Persistent theme toggle across login and dashboard views.
- **Error Boundary & Resilient Storage:** Global React `ErrorBoundary` prevents blank error screens; `storageService.js` handles unavailable/malformed `localStorage` safely and migrates legacy stored profile names automatically without losing assignments.
- **Accessibility:** Semantic landmarks, visible labels, `aria-invalid`/`aria-describedby` inline validation, keyboard-accessible dialogs (`Escape` to close, focus management), pointer cursors on all interactive controls, and icon + text status badges.

---

## Technology Stack

- **UI Framework:** React 19
- **Routing:** React Router DOM v7
- **Build Tool:** Vite 6 (with `@rollup/wasm-node` override for cross-platform compatibility on Windows Application Control environments)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** Lucide React & custom SVG emblem (`BrandLogo`)
- **Testing:** Vitest 3 + React Testing Library + jsdom

---

## Prerequisites

- **Node.js** `v18.0.0` or higher (verified with `v22.19.0`)
- **npm** `v9.0.0` or higher (verified with `v11.10.1`)

```bash
node -v
npm -v
```

---

## Installation & Local Setup

1. **Clone or open the repository:**

   ```bash
   git clone <your-repository-url>
   cd "Student Review Dashboard"
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

---

## Running Locally

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your browser (for example, `http://localhost:5173` or the port specified via `--port`).

### Run automated tests

```bash
npm test
```

Runs `4` test suites (`23` tests) covering progress/completion calculations, form & submission validators, `localStorage` recovery & migration, route guards, role isolation, submission workflow, and Admin review persistence.

### Build & preview production bundle

```bash
npm run build
npm run preview
```

---

## Accounts & Roles

The application initializes **2 Admin** accounts and **5 Student** accounts on first load:

| Name | Email | Role | User ID |
| --- | --- | --- | --- |
| Sandeep Kumar | `sandeep.kumar@joineazy.edu` | Admin | `user_admin_1` |
| Neha Sharma | `neha.sharma@joineazy.edu` | Admin | `user_admin_2` |
| Aarav Sharma | `aarav.sharma@joineazy.edu` | Student | `user_student_1` |
| Priya Verma | `priya.verma@joineazy.edu` | Student | `user_student_2` |
| Rahul Kumar | `rahul.kumar@joineazy.edu` | Student | `user_student_3` |
| Ananya Singh | `ananya.singh@joineazy.edu` | Student | `user_student_4` |
| Rohan Gupta | `rohan.gupta@joineazy.edu` | Student | `user_student_5` |

Use the **Logout** button in the top navigation bar at any time to sign out and switch accounts.

---

## Routing & Session Security

EduTrack uses `react-router-dom` with declarative route guards (`ProtectedRoute`, `PublicOnlyRoute`, `RoleHomeRedirect`):

| Path | Component | Access Rule | Description |
| --- | --- | --- | --- |
| `/` | `RoleHomeRedirect` | Auto-redirect | Redirects unauthenticated users to `/login`, Admins to `/admin`, and Students to `/student`. |
| `/login` | `LoginPage` | Public-only (`PublicOnlyRoute`) | Role selection screen (`Admin Login`, `Student Login`); redirects signed-in users to their dashboard. |
| `/login/:role` | `LoginPage` | Public-only (`PublicOnlyRoute`) | Role-filtered account selection (`/login/admin` or `/login/student`); invalid roles redirect to `/login`. |
| `/admin` | `AdminDashboard` | Protected (`admin` only) | Admin overview metrics, assignment cards, and Submission Review section. |
| `/admin/assignments` | `AdminAssignmentManagement` | Protected (`admin` only) | Dedicated management table/cards to create, edit, delete, and review assignments. |
| `/admin/assignments/:assignmentId/review` | `AssignmentReview` | Protected (`admin` only) | Per-student submission status, links, and class completion review for one assignment. |
| `/student` | `StudentDashboard` | Protected (`student` only) | Student progress summary, filters, and assigned coursework cards. |
| `/student/assignments/:assignmentId` | `StudentAssignmentDetails` | Protected (`student` only) | Detailed view for one assigned task with instructions, Drive link, and submission details. |
| `*` | `NotFoundPage` | Any | 404 Not Found page with a direct link back to the active dashboard or `/login`. |

### Navigation & Security Safeguards
- **History Replacement & Back-Button Protection:** Login uses `navigate(..., { replace: true })`, and `PublicOnlyRoute` redirects authenticated users away from `/login` and `/login/:role` so browser Back navigation cannot return to role/account selection after signing in.
- **Role Isolation & Logout Protection:** Unauthenticated users are redirected to `/login`, cross-role access redirects back to the active user's own dashboard, and `pageshow` (bfcache) + `storage` listeners re-sync session state so protected dashboards cannot be reopened after logout.
- **Content Security Policy (CSP):** Configured in `vite.config.js` for both `server.headers` (permitting local Vite HMR `ws:`/`wss:` and dev modules) and stricter `preview.headers` (`script-src 'self'`).

---

## Folder Structure

```text
Student Review Dashboard/
├── index.html
├── package.json
├── vercel.json
├── vite.config.js
├── README.md
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── assignments/
    │   │   ├── AdminSubmissionDetailModal.jsx
    │   │   ├── AssignmentCard.jsx
    │   │   ├── AssignmentFilters.jsx
    │   │   ├── AssignmentForm.jsx
    │   │   ├── StatusBadge.jsx
    │   │   └── StudentSubmissionModal.jsx
    │   ├── common/
    │   │   ├── BrandLogo.jsx
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── DashboardLayout.jsx
    │   │   ├── EmptyState.jsx
    │   │   ├── ErrorBoundary.jsx
    │   │   ├── Header.jsx
    │   │   ├── Modal.jsx
    │   │   └── ProgressBar.jsx
    │   ├── dashboard/
    │   │   └── StatCard.jsx
    │   └── routing/
    │       └── RouteGuards.jsx
    ├── context/
    │   └── AppContext.jsx
    ├── data/
    │   └── seedData.js
    ├── pages/
    │   ├── AdminAssignmentManagement.jsx
    │   ├── AdminDashboard.jsx
    │   ├── AssignmentReview.jsx
    │   ├── LoginPage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── StudentAssignmentDetails.jsx
    │   └── StudentDashboard.jsx
    ├── services/
    │   └── storageService.js
    ├── test/
    │   ├── setup.js
    │   ├── App.test.jsx
    │   ├── calculations.test.js
    │   ├── storageService.test.js
    │   └── validators.test.js
    └── utils/
        ├── calculations.js
        ├── dateUtils.js
        └── validators.js
```

---

## Component Architecture

- **`App.jsx` & `AppContext.jsx`:** Wraps routes in `ErrorBoundary`, manages persisted users, assignments, active session (`pageshow`/`storage` sync), theme, toast notifications, and CRUD/review actions.
- **`RouteGuards.jsx` & `DashboardLayout.jsx`:** Enforce role-based access (`ProtectedRoute`, `PublicOnlyRoute`, `RoleHomeRedirect`) and render the shared header, storage alerts, and toast notifications.
- **`LoginPage.jsx` & `BrandLogo.jsx`:** Two-step role-first login (`/login` → `/login/:role`) featuring the custom EduTrack clipboard-checkmark brand emblem.
- **`Header.jsx`:** Responsive full-width navigation bar with role-scoped `NavLink` items, active user badge, Light/Dark toggle, and red **Logout** button.
- **`StudentDashboard.jsx`, `StudentAssignmentDetails.jsx` & `StudentSubmissionModal.jsx`:** Student progress metrics, filtering/sorting, assignment cards, details route, and two-step validated submission flow.
- **`AdminDashboard.jsx`, `AdminAssignmentManagement.jsx`, `AssignmentReview.jsx` & `AdminSubmissionDetailModal.jsx`:** Admin overview, CRUD management table, Submission Review section, and per-student review modal with persisted **Mark as Reviewed** state.
- **`storageService.js`:** Centralizes `localStorage` access, schema checks, legacy profile migration, and corrupted JSON recovery.
- **`calculations.js`, `dateUtils.js`, `validators.js`:** Pure functions for role-scoped selectors, weighted completion rates, local overdue checks, and form/URL validation.

---

## Data Model & `localStorage` Keys

### `localStorage` Keys
- `joineazy_users`: Array of user profile objects.
- `joineazy_assignments`: Array of assignment objects with embedded per-student `submissions` records.
- `joineazy_active_user`: ID of the currently signed-in user.
- `joineazy_theme`: `'light'` or `'dark'`.

### Assignment Shape

```json
{
  "id": "assignment_1",
  "title": "Build a Responsive Landing Page",
  "description": "Create a responsive academic portal landing page...",
  "dueDate": "2026-12-25",
  "driveUrl": "https://drive.google.com/drive/folders/cs301-landing-page-brief",
  "createdBy": "user_admin_1",
  "assignedStudentIds": ["user_student_1", "user_student_2"],
  "submissions": {
    "user_student_1": {
      "status": "submitted",
      "submittedAt": "2026-12-16T10:30:00.000Z",
      "githubUrl": "https://github.com/aaravsharma/responsive-landing-page",
      "liveUrl": "https://aarav-landing.vercel.app",
      "driveUrl": "https://drive.google.com/file/d/aarav-landing-submission/view",
      "description": "Built a responsive React and Tailwind CSS landing page...",
      "reviewStatus": "reviewed",
      "reviewedAt": "2026-12-16T15:00:00.000Z",
      "reviewedBy": "user_admin_1",
      "studentProfile": {
        "id": "user_student_1",
        "name": "Aarav Sharma",
        "email": "aarav.sharma@joineazy.edu",
        "role": "student"
      }
    },
    "user_student_2": {
      "status": "not_submitted",
      "submittedAt": null
    }
  },
  "createdAt": "2026-12-10T09:00:00.000Z",
  "updatedAt": "2026-12-10T09:00:00.000Z"
}
```

---

## Design Decisions & Limitations

1. **Explicit Student Audience Resolution:** Selecting **All Students** stores the resolved array of all 5 student IDs in `assignedStudentIds` rather than a dynamic `"all"` string so completion denominators and edit diffs stay deterministic.
2. **Weighted Admin Aggregate Completion:** Overall Admin completion divides total submitted student-assignment pairs by total assigned slots across that Admin's assignments, rather than averaging per-assignment percentages.
3. **Client-Side Persistence Only:** Data persists per browser profile in `localStorage`, and external Google Drive / GitHub links are confirmed by the student and reviewed manually by the Admin without server-side verification.

---

## Deployment on Vercel

The repository includes `vercel.json` with SPA fallback rewrites (`/(.*) -> /index.html`) so direct navigation and page refreshes on React Router routes (`/login/admin`, `/admin`, `/student`, etc.) work without 404 errors, along with production CSP and security headers.

- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`
