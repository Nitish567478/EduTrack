# EduTrack — Course, Group & Assignment Management Platform

A responsive, frontend-only Course, Group & Assignment Management web application built with **React 19**, **React Router DOM v7**, **Vite 6**, and **Tailwind CSS v4**.

> **Architecture Note:** EduTrack is a **frontend-only single-page application** located under `frontend/`. Session state uses a simulated client-side JWT-style token (`edutrack_session_token`) stored in `localStorage` for demonstration purposes (without a backend server), and all courses, assignments, course groups, and submission acknowledgements persist across page refreshes in `localStorage`.

---

## Table of Contents

1. [Overview](#overview)
2. [Implemented Features](#implemented-features)
3. [Technology Stack](#technology-stack)
4. [Prerequisites](#prerequisites)
5. [Installation & Local Setup](#installation--local-setup)
6. [Running Tests & Production Build](#running-tests--production-build)
7. [Seeded Accounts & Roles](#seeded-accounts--roles)
8. [Routing Structure](#routing-structure)
9. [Folder Structure](#folder-structure)
10. [Data Model & `localStorage` Keys](#data-model--localstorage-keys)
11. [Design Decisions & Limitations](#design-decisions--limitations)
12. [Vercel Deployment Configuration](#vercel-deployment-configuration)

---

## Overview

EduTrack organizes academic coursework around courses with two distinct role-based experiences:

- **Professor Portal (`/professor`):** Manage courses created by the professor, create and edit Individual or Group assignments with deadlines and external OneDrive links, and track submission acknowledgement counts and per-student / per-group drill-down statuses.
- **Student Portal (`/student`):** View enrolled courses (or enroll in additional courses), access assignment deadlines and external OneDrive links, form or join course-scoped groups, and complete submission acknowledgements.

---

## Implemented Features

### Authentication & Role-Based Access
- **Login (`/login`) & Registration (`/register`):** Full email/password validation, password confirmation on signup, duplicate email detection, explicit `Student` or `Professor` role selection on registration, and quick-fill demo account cards on `/login`.
- **Simulated JWT Token Persistence:** Successful login or registration issues a simulated JWT-style token saved in `localStorage` (`edutrack_session_token`). Refreshing any route preserves the active session; clicking **Logout** clears the token and redirects to `/login`.
- **Protected & Role-Restricted Routes:** Unauthenticated visitors are redirected to `/login`. Authenticated Professors are redirected away from `/student*` routes, and Students are redirected away from `/professor*` routes. Includes a dedicated fallback 404 page (`*`).

### Professor Workflow
- **Courses Dashboard (`/professor`):** Displays metric cards (`Courses Taught`, `Total Assignments`, `Enrolled Students`, `Active Groups`), course cards owned by the logged-in professor identified by auto-generated unique Course Codes (`EDU-2026-001`), configurable **Maximum Group Members** per course, **Create Course** / **Edit Course** modals, and an explicit empty state for newly registered professors.
- **Course Assignment Management (`/professor/courses/:courseId/assignments`):** Displays published and draft assignments with search and filters (`All`, `Individual`, `Group`, `Overdue`), deadline timestamps, Drive links, overdue indicators, one-click publishing for drafts, and **Course & Group Settings** editing.
- **Create & Edit Assignments (`/professor/courses/:courseId/assignments/new`, `/professor/assignments/:assignmentId/edit`):** Validated form with title, instructions/description, date + time deadline (`datetime-local`), Google Drive assignment link, submission type (`individual` | `group`), and **Save as Draft** vs **Publish Assignment** actions.
- **Accurate Tracking & Submission Inspection:**
  - **Individual assignments** count enrolled students (`submittedCount` of `expectedCount students`) and list Submitted and Pending students.
  - **Group assignments** count course groups (`submittedCount` of `expectedCount groups`) rather than individual student headcount, showing each group's name, leader, members, status, and timestamp.
  - Clicking **View Submission** on any submitted student or group opens a detailed modal showing the unique Submission ID (`SUB-YYYY-####`, with **Copy Submission ID**), student or group member roster, project description, clickable resource links (`GitHub Repository`, `Live Project URL`, `Google Drive Link`), and additional notes.

### Student Workflow
- **Enrolled Courses Dashboard (`/student`):** Displays enrolled courses with Course Codes, per-course completion progress bars (counting published assignments only), active group indicator, overall completion stats, empty state handling, and an **Enroll in Course** modal.
- **Course Assignments (`/student/courses/:courseId/assignments`):** Displays only **published** assignments (drafts remain hidden from students), showing title, deadline, submission type, a **View Details** button opening a read-only **Assignment Details** modal (`Assignment ID`, `Course Name`, `Course ID`, `Professor Name`, `Deadline`, `Creation Date`, `Submission Type`, and clickable `Google Drive Assignment Link`), search/filter controls, and **Overdue** highlights on unsubmitted past-deadline work.
- **Individual Submission Workflow:** Clicking **Submit Assignment** opens a dedicated Individual Submission modal pre-populated with Student Name, Student Email, persistent Student ID (`STU-YYYY-###`), Course details, and Assignment metadata. Requires a `30–500` word Project Description (with live word counter), a valid **GitHub Repository URL**, and a valid **Google Drive Link**, while **Live Project URL** and **Additional Notes** are optional. Students review all details (**Review Submission**) before clicking **Confirm and Submit** to generate a unique Submission ID (`SUB-YYYY-####`).
- **Course-Scoped Groups & Capacity Limits (`/student/courses/:courseId/groups`):** Groups are strictly scoped to one course, and each student may belong to at most one group per course. Group cards display `Members: X/Y` and `Status: Full` / available seats based on the professor's configured `maxGroupMembers`; attempting to join a full group displays an explicit limit error without exceeding capacity.
- **Group Assignment Workflow:**
  - Ungrouped students see `"You are not part of any group. Create or join one to submit this assignment."` with a shortcut to the course Groups page.
  - Only the **Group Leader** sees the **Submit Assignment** button, opening the dedicated Group Submission modal pre-populated with Group Name, Group ID, Leader details, and the full Member Roster (requiring a `30–1000` word description, GitHub Repository URL, and Google Drive Link; Live URL & Notes optional).
  - Once confirmed by the leader, one shared group submission record (`SUB-YYYY-####`) is saved, and all group members immediately see `Submitted by [Leader Name] on [date and time]` along with a **View Submission** inspection view.

---

## Technology Stack

- **UI Framework:** React 19
- **Routing:** React Router DOM v7
- **Build Tool:** Vite 6 (`@rollup/wasm-node` override configured for cross-platform compatibility)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** Lucide React & custom `BrandLogo` SVG
- **Testing:** Vitest 3 + React Testing Library + jsdom

---

## Prerequisites

- **Node.js** `v18.0.0` or higher
- **npm** `v9.0.0` or higher

```bash
node -v
npm -v
```

---

## Installation & Local Setup

All frontend source code and dependencies live in the `frontend/` directory:

```bash
cd frontend
npm install
npm run dev
```

Vite starts the local development server (default `http://localhost:5173`). You can sign in using any seeded demo profile on `/login` or register a new Student/Professor account on `/register`.

---

## Running Tests & Production Build

Run unit/integration tests and the production bundle from `frontend/` (or with `--prefix frontend` from the repo root):

```bash
cd frontend
npm test
npm run build
npm run preview
```

Current test coverage includes unit tests for calculations, form validators, storage/token serialization, and integration tests for authentication, role route protection, assignment creation/tracking, individual acknowledgement, course groups, and leader-only group acknowledgement.

---

## Seeded Accounts & Roles

All seeded demo accounts use the password **`Password@123`**:

| Role | Name | Email | Default Password |
| :--- | :--- | :--- | :--- |
| Professor | Prof. Sandeep Kumar | `sandeep.kumar@edutrack.edu` | `Password@123` |
| Professor | Prof. Neha Sharma | `neha.sharma@edutrack.edu` | `Password@123` |
| Student | Aarav Sharma | `aarav.sharma@edutrack.edu` | `Password@123` |
| Student | Priya Verma | `priya.verma@edutrack.edu` | `Password@123` |
| Student | Rahul Kumar | `rahul.kumar@edutrack.edu` | `Password@123` |
| Student | Ananya Singh | `ananya.singh@edutrack.edu` | `Password@123` |
| Student | Rohan Gupta | `rohan.gupta@edutrack.edu` | `Password@123` |

*Demo scenario highlight in `CS301`: `Aarav Sharma` leads `Team Alpha` (pending group assignment), `Priya Verma` is a non-leader member of `Team Alpha`, `Rahul Kumar` leads `Code Crafters` (already acknowledged), and `Rohan Gupta` starts ungrouped in `CS301` so group creation/joining and the ungrouped assignment notice can be tested directly.*

---

## Routing Structure

| Route | Access | Page |
| :--- | :--- | :--- |
| `/` | Authenticated / Guest | Redirects to `/professor`, `/student`, or `/login` |
| `/login` | Public only | Login form + Demo account quick-fill |
| `/register` | Public only | Registration form with Student / Professor selector |
| `/professor` | Professor only | Course cards & create course modal |
| `/professor/courses/:courseId/assignments` | Professor only | Course assignment tracking & student/group drill-down |
| `/professor/courses/:courseId/assignments/new` | Professor only | Create assignment form |
| `/professor/assignments/:assignmentId/edit` | Professor only | Edit assignment form |
| `/student` | Student only | Enrolled courses & course enrollment modal |
| `/student/courses/:courseId/assignments` | Student only | Course assignments, filters, OneDrive links & acknowledgements |
| `/student/courses/:courseId/groups` | Student only | Course-scoped group creation, joining & membership |
| `*` | Any | Not Found (`404`) fallback page |

---

## Folder Structure

```text
Student Review Dashboard/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       │   ├── assignments/
│       │   │   ├── AssignmentDetailsModal.jsx
│       │   │   ├── CourseFormModal.jsx
│       │   │   ├── GroupSubmissionModal.jsx
│       │   │   ├── IndividualSubmissionModal.jsx
│       │   │   ├── StatusBadge.jsx
│       │   │   ├── SubmissionDetailContent.jsx
│       │   │   ├── SubmissionDetailModal.jsx
│       │   │   └── SubmissionFormFields.jsx
│       │   ├── common/
│       │   │   ├── BrandLogo.jsx
│       │   │   ├── ConfirmDialog.jsx
│       │   │   ├── DashboardLayout.jsx
│       │   │   ├── EmptyState.jsx
│       │   │   ├── ErrorBoundary.jsx
│       │   │   ├── Header.jsx
│       │   │   ├── Modal.jsx
│       │   │   └── ProgressBar.jsx
│       │   ├── dashboard/
│       │   │   └── StatCard.jsx
│       │   └── routing/
│       │       └── RouteGuards.jsx
│       ├── context/
│       │   └── AppContext.jsx
│       ├── data/
│       │   └── seedData.js
│       ├── pages/
│       │   ├── NotFoundPage.jsx
│       │   ├── auth/
│       │   │   ├── LoginPage.jsx
│       │   │   └── RegisterPage.jsx
│       │   ├── professor/
│       │   │   ├── ProfessorAssignmentFormPage.jsx
│       │   │   ├── ProfessorCourseAssignments.jsx
│       │   │   └── ProfessorDashboard.jsx
│       │   └── student/
│       │       ├── StudentCourseAssignments.jsx
│       │       ├── StudentCourseGroups.jsx
│       │       └── StudentDashboard.jsx
│       ├── services/
│       │   ├── authService.js
│       │   └── storageService.js
│       ├── test/
│       │   ├── App.test.jsx
│       │   ├── calculations.test.js
│       │   ├── setup.js
│       │   ├── storageService.test.js
│       │   └── validators.test.js
│       └── utils/
│           ├── calculations.js
│           ├── dateUtils.js
│           ├── idGenerators.js
│           └── validators.js
├── README.md
├── spec2.md
└── vercel.json
```

---

## Data Model & `localStorage` Keys

State is persisted cleanly in the following keys (`frontend/src/services/storageService.js`):

- `edutrack_users`: Registered and seeded users (`id`, `studentId` for students, `name`, `email`, `password`, `role`)
- `edutrack_courses`: Courses (`id`, `code`, `name`, `semester`, `description`, `professorId`, `maxGroupMembers`, `studentIds`)
- `edutrack_assignments`: Course assignments (`id`, `courseId`, `title`, `description`, `deadline`, `oneDriveLink`, `submissionType`, `createdBy`, `createdAt`)
- `edutrack_groups`: Course-scoped groups (`id`, `courseId`, `name`, `leaderId`, `memberIds`)
- `edutrack_individual_submissions`: Individual project submission records (`submissionId`, `courseId`, `assignmentId`, `studentId`, `studentCode`, `studentName`, `studentEmail`, `projectDescription`, `githubUrl`, `liveUrl`, `driveUrl`, `notes`, `status`, `submittedAt`)
- `edutrack_group_submissions`: Shared group project submission records (`submissionId`, `courseId`, `assignmentId`, `groupId`, `groupName`, `leaderId`, `leaderName`, `leaderEmail`, `members`, `projectDescription`, `githubUrl`, `liveUrl`, `driveUrl`, `notes`, `status`, `submittedAt`)
- `edutrack_individual_acks`: Legacy/compatibility individual acknowledgement records (`id`, `assignmentId`, `studentId`, `acknowledgedAt`)
- `edutrack_group_acks`: Legacy/compatibility group acknowledgement records (`id`, `assignmentId`, `groupId`, `acknowledgedBy`, `acknowledgedAt`)
- `edutrack_session_token`: Simulated JWT-style session token
- `edutrack_theme`: Theme preference (`light` | `dark`)

If any stored JSON value is corrupted or invalid, `storageService.js` catches parse errors and safely restores default seed data without crashing the app.

---

## Design Decisions & Limitations

- **Frontend-Only Persistence:** No live database or backend API is connected; clearing browser site data resets changes back to seed data. Same-browser multi-tab state synchronizes automatically via the `storage` event.
- **Simulated Auth Token:** Client-side base64url JWT-style encoding illustrates token-based session handling cleanly in the browser without implying server-side cryptographic security.
- **External OneDrive Workflow:** Assignments link directly to external HTTPS OneDrive URLs; EduTrack tracks confirmation/acknowledgement workflows rather than storing uploaded binary files.
- **Course-Scoped Groups:** Keeping groups isolated per `courseId` prevents cross-course membership conflicts and allows accurate group-level denominator counts in professor assignment tracking.

---

## Vercel Deployment Configuration

Both the repository root `vercel.json` and `frontend/vercel.json` are configured for building the `/frontend` Vite app (`frontend/dist`) with SPA fallback rewrites (`/(.*) -> /index.html`) and CSP security headers. When importing the repository into Vercel, either use the root configuration as-is or set the Root Directory to `frontend`.
