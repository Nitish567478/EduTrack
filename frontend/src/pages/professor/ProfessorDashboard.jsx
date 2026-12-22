import { useCallback, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Pencil,
  Plus,
  Trash2,
  Users,
  UsersRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CourseFormModal from '../../components/assignments/CourseFormModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import StatCard from '../../components/dashboard/StatCard';
import { useApp } from '../../context/AppContext';
import {
  getAssignmentsForCourse,
  getGroupsForCourse,
} from '../../utils/calculations';
import { getCourseMaxGroupMembers } from '../../utils/idGenerators';

export default function ProfessorDashboard() {
  const {
    activeUser,
    courses,
    professorCourses,
    assignments,
    groups,
    createCourse,
    updateCourse,
    deleteCourse,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);

  const totalAssignments = professorCourses.reduce(
    (sum, course) => sum + getAssignmentsForCourse(assignments, course.id).length,
    0
  );
  const totalStudents = new Set(
    professorCourses.flatMap((course) => course.studentIds || [])
  ).size;
  const totalGroups = professorCourses.reduce(
    (sum, course) => sum + getGroupsForCourse(groups, course.id).length,
    0
  );

  const handleOpenCreate = () => {
    setEditingCourse(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (course) => {
    setEditingCourse(course);
    setIsModalOpen(true);
  };

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingCourse(null);
  }, []);

  const handleCloseDelete = useCallback(() => {
    setDeletingCourse(null);
  }, []);

  const handleConfirmDelete = () => {
    if (!deletingCourse) return;
    deleteCourse(deletingCourse.id);
    setDeletingCourse(null);
  };

  const handleSaveCourse = (values, courseToEdit) => {
    if (courseToEdit) {
      return updateCourse(courseToEdit.id, values);
    }
    return createCourse(values);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Professor Dashboard — {activeUser.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select a course to manage assignments, inspect student submissions,
            and configure course group limits.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Course</span>
        </button>
      </div>

      <section
        aria-label="Professor overview metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Courses Taught"
          value={professorCourses.length}
          subtext="Assigned to your account"
          icon={BookOpen}
          accent="indigo"
        />
        <StatCard
          label="Total Assignments"
          value={totalAssignments}
          subtext="Across your courses"
          icon={ClipboardList}
          accent="slate"
        />
        <StatCard
          label="Enrolled Students"
          value={totalStudents}
          subtext="Unique students across courses"
          icon={Users}
          accent="emerald"
        />
        <StatCard
          label="Active Groups"
          value={totalGroups}
          subtext="Course-scoped student teams"
          icon={UsersRound}
          accent="amber"
        />
      </section>

      {professorCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="You do not have any courses assigned yet. Create your first course to begin publishing assignments and tracking submissions."
          actionLabel="Create Course"
          onAction={handleOpenCreate}
        />
      ) : (
        <section
          aria-label="Your taught courses"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {professorCourses.map((course) => {
            const courseAssignments = getAssignmentsForCourse(
              assignments,
              course.id
            );
            const courseGroups = getGroupsForCourse(groups, course.id);
            const maxGroupMembers = getCourseMaxGroupMembers(course);

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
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
                    <Link
                      to={`/professor/courses/${course.id}/assignments`}
                      className="hover:text-indigo-600 focus:outline-none focus:underline dark:hover:text-indigo-400"
                    >
                      {course.name}
                    </Link>
                  </h2>

                  {course.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {course.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {courseAssignments.length} assignment
                        {courseAssignments.length === 1 ? '' : 's'}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {course.studentIds.length} student
                        {course.studentIds.length === 1 ? '' : 's'}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {courseGroups.length} group
                        {courseGroups.length === 1 ? '' : 's'} (max{' '}
                        {maxGroupMembers})
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <Link
                      to={`/professor/courses/${course.id}/assignments`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:underline dark:text-indigo-400"
                    >
                      <span>Open Course Assignments</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(course)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingCourse(course)}
                        aria-label={`Delete course ${course.code}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <CourseFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        editingCourse={editingCourse}
        existingCourses={courses}
        onSaveCourse={handleSaveCourse}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCourse)}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Course"
        message={
          deletingCourse
            ? `Are you sure you want to permanently delete "${deletingCourse.code} — ${deletingCourse.name}"? This will remove the course, its assignments, groups, tasks, and all associated submissions from every view.`
            : ''
        }
        confirmLabel="Delete Course"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
