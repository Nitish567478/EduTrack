import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Plus,
  UsersRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ProgressBar from '../../components/common/ProgressBar';
import StatCard from '../../components/dashboard/StatCard';
import { useApp } from '../../context/AppContext';
import {
  calculateStudentCourseProgress,
  getPublishedAssignmentsForCourse,
  getStudentGroupInCourse,
} from '../../utils/calculations';

export default function StudentDashboard() {
  const {
    activeUser,
    users,
    courses,
    studentCourses,
    assignments,
    groups,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions,
    enrollInCourse,
  } = useApp();

  const [enrollModalOpen, setEnrollModalOpen] = useState(false);

  const userById = new Map(users.map((u) => [u.id, u]));
  const availableCourses = courses.filter(
    (c) => !c.studentIds.includes(activeUser.id)
  );

  const allEnrolledAssignments = studentCourses.flatMap((course) =>
    getPublishedAssignmentsForCourse(assignments, course.id)
  );
  const overallStats = calculateStudentCourseProgress(
    allEnrolledAssignments,
    activeUser.id,
    groups,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Student Dashboard — {activeUser.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Open any enrolled course to view assignments, manage your course
            group, and acknowledge submissions.
          </p>
        </div>

        {availableCourses.length > 0 && (
          <button
            type="button"
            onClick={() => setEnrollModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Enroll in Course</span>
          </button>
        )}
      </div>

      <section
        aria-label="Student course overview"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Enrolled Courses"
          value={studentCourses.length}
          subtext="Current semester"
          icon={BookOpen}
          accent="indigo"
        />
        <StatCard
          label="Total Assignments"
          value={overallStats.total}
          subtext="Across enrolled courses"
          icon={ClipboardList}
          accent="slate"
        />
        <StatCard
          label="Acknowledged"
          value={overallStats.completed}
          subtext={`${overallStats.pending} pending`}
          icon={UsersRound}
          accent="emerald"
        />
        <StatCard
          label="Overall Progress"
          value={`${overallStats.percentage}%`}
          subtext={`${overallStats.completed} of ${overallStats.total} completed`}
          icon={ClipboardList}
          accent="indigo"
          progressValue={overallStats.percentage}
        />
      </section>

      {studentCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No enrolled courses"
          description="You are not enrolled in any courses for the current semester yet. Browse available courses to enroll."
          actionLabel={
            availableCourses.length > 0 ? 'Browse Courses' : undefined
          }
          onAction={
            availableCourses.length > 0
              ? () => setEnrollModalOpen(true)
              : undefined
          }
        />
      ) : (
        <section
          aria-label="Your enrolled courses"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {studentCourses.map((course) => {
            const professor = userById.get(course.professorId);
            const courseAssignments = getPublishedAssignmentsForCourse(
              assignments,
              course.id
            );
            const progress = calculateStudentCourseProgress(
              courseAssignments,
              activeUser.id,
              groups,
              individualAcks,
              groupAcks,
              individualSubmissions,
              groupSubmissions
            );
            const studentGroup = getStudentGroupInCourse(
              groups,
              course.id,
              activeUser.id
            );

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                      {course.code}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {course.semester}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {course.name}
                  </h2>

                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {professor?.name || 'Professor'}
                  </p>

                  {course.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {course.description}
                    </p>
                  )}

                  <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        Course Progress: {progress.percentage}%
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {progress.completed}/{progress.total}
                      </span>
                    </div>
                    <ProgressBar
                      value={progress.percentage}
                      label={`Progress in ${course.name}`}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Group:{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {studentGroup ? studentGroup.name : 'Not joined yet'}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/student/courses/${course.id}/assignments`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                    >
                      <span>Open Assignments</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <Link
                      to={`/student/courses/${course.id}/groups`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Groups</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <Modal
        isOpen={enrollModalOpen}
        onClose={() => setEnrollModalOpen(false)}
        title="Enroll in a Course"
        description="Join an available Fall 2026 course to view its assignments and groups."
      >
        {availableCourses.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            You are already enrolled in all available courses.
          </p>
        ) : (
          <div className="space-y-3">
            {availableCourses.map((course) => {
              const prof = userById.get(course.professorId);
              return (
                <div
                  key={course.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-700"
                >
                  <div>
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {course.code} · {course.semester}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {course.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {prof?.name || 'Professor'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      enrollInCourse(course.id);
                      if (availableCourses.length === 1) {
                        setEnrollModalOpen(false);
                      }
                    }}
                    className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Enroll
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
