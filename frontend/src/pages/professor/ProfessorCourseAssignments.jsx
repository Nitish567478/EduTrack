import { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  Search,
  SearchX,
  Settings2,
  Trash2,
  Users,
  UsersRound,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CourseFormModal from '../../components/assignments/CourseFormModal';
import StatusBadge from '../../components/assignments/StatusBadge';
import SubmissionDetailModal from '../../components/assignments/SubmissionDetailModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';
import { useApp } from '../../context/AppContext';
import {
  calculateAssignmentTracking,
  getAssignmentsForCourse,
  getGroupsForCourse,
} from '../../utils/calculations';
import {
  formatDateTime,
  formatTimestamp,
  isDeadlinePassed,
} from '../../utils/dateUtils';
import { getCourseMaxGroupMembers } from '../../utils/idGenerators';

export default function ProfessorCourseAssignments() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    activeUser,
    courses,
    assignments,
    users,
    groups,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions,
    updateCourse,
    deleteCourse,
    updateAssignment,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [expandedAssignmentId, setExpandedAssignmentId] = useState(null);
  const [selectedSubmissionView, setSelectedSubmissionView] = useState(null); // { submission, assignment }
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isDeleteCourseOpen, setIsDeleteCourseOpen] = useState(false);

  const course = courses.find((c) => c.id === courseId);

  const courseAssignments = useMemo(
    () => getAssignmentsForCourse(assignments, courseId),
    [assignments, courseId]
  );

  const courseGroups = useMemo(
    () => getGroupsForCourse(groups, courseId),
    [groups, courseId]
  );

  const handleCloseCourseModal = useCallback(() => {
    setIsCourseModalOpen(false);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setSelectedSubmissionView(null);
  }, []);

  const handleCloseDeleteCourse = useCallback(() => {
    setIsDeleteCourseOpen(false);
  }, []);

  const handleConfirmDeleteCourse = () => {
    if (!course) return;
    const res = deleteCourse(course.id);
    setIsDeleteCourseOpen(false);
    if (res?.ok) {
      navigate('/professor', { replace: true });
    }
  };

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courseAssignments
      .filter((assignment) => {
        if (query && !assignment.title.toLowerCase().includes(query)) {
          return false;
        }
        if (typeFilter === 'individual') {
          return assignment.submissionType === 'individual';
        }
        if (typeFilter === 'group') {
          return assignment.submissionType === 'group';
        }
        if (typeFilter === 'overdue') {
          const tracking = calculateAssignmentTracking({
            assignment,
            course,
            users,
            groups,
            individualAcks,
            groupAcks,
            individualSubmissions,
            groupSubmissions,
          });
          return (
            isDeadlinePassed(assignment.deadline) && tracking.pendingCount > 0
          );
        }
        return true;
      })
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [
    courseAssignments,
    searchQuery,
    typeFilter,
    course,
    users,
    groups,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions,
  ]);

  if (!course || course.professorId !== activeUser.id) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Course not found"
        description="This course does not exist or belongs to another professor."
        actionLabel="Back to Professor Dashboard"
        onAction={() => navigate('/professor')}
      />
    );
  }

  const maxGroupMembers = getCourseMaxGroupMembers(course);

  const renderTrackingRow = (row, assignment) => {
    const isSubmitted = row.status === 'submitted';
    return (
      <div
        key={row.id}
        className="flex flex-col justify-between gap-2 px-4 py-3 text-sm sm:flex-row sm:items-center"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-slate-900 dark:text-slate-100">
              {row.name}
            </p>
            {row.submissionId && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {row.submissionId}
              </span>
            )}
          </div>
          {assignment.submissionType === 'group' ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Leader: {row.leader?.name || 'Unknown'} · Members:{' '}
              {row.members.map((m) => m.name).join(', ')}
            </p>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {row.email} · {row.studentId}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {row.acknowledgedAt && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {assignment.submissionType === 'group'
                ? `By ${row.acknowledgedByName} · `
                : ''}
              {formatTimestamp(row.acknowledgedAt)}
            </span>
          )}
          <StatusBadge status={row.status} />
          {isSubmitted && row.submission && (
            <button
              type="button"
              onClick={() =>
                setSelectedSubmissionView({
                  submission: row.submission,
                  assignment,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Submission</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/professor"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Courses</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsCourseModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            <span>Course &amp; Group Settings</span>
          </button>

          <button
            type="button"
            onClick={() => setIsDeleteCourseOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 shadow-xs transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete Course</span>
          </button>

          <Link
            to={`/professor/courses/${course.id}/assignments/new`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Assignment</span>
          </Link>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            {course.code}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {course.semester}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {course.name}
        </h1>
        {course.description && (
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {course.description}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{course.studentIds.length} enrolled students</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>{courseAssignments.length} assignments</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UsersRound className="h-4 w-4" aria-hidden="true" />
            <span>
              {courseGroups.length} course groups (max {maxGroupMembers}{' '}
              members/group)
            </span>
          </span>
        </div>
      </section>

      {courseAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments in this course yet"
          description="Create your first Individual or Group assignment for students enrolled in this course."
          actionLabel="Create Assignment"
          onAction={() =>
            navigate(`/professor/courses/${course.id}/assignments/new`)
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
            <div className="relative flex-1 sm:max-w-xs">
              <label htmlFor="prof-assignment-search" className="sr-only">
                Search assignments
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="prof-assignment-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assignments..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter course assignments"
            >
              {[
                { value: 'all', label: 'All' },
                { value: 'individual', label: 'Individual' },
                { value: 'group', label: 'Group' },
                { value: 'overdue', label: 'Overdue' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTypeFilter(opt.value)}
                  aria-pressed={typeFilter === opt.value}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    typeFilter === opt.value
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filteredAssignments.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching assignments"
              description="Try clearing your search or switching filters."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setTypeFilter('all');
              }}
            />
          ) : (
            <div className="space-y-4">
              {filteredAssignments.map((assignment) => {
                const tracking = calculateAssignmentTracking({
                  assignment,
                  course,
                  users,
                  groups,
                  individualAcks,
                  groupAcks,
                  individualSubmissions,
                  groupSubmissions,
                });
                const isOverdue =
                  isDeadlinePassed(assignment.deadline) &&
                  tracking.pendingCount > 0;
                const isExpanded = expandedAssignmentId === assignment.id;
                const submittedRows = tracking.rows.filter(
                  (r) => r.status === 'submitted'
                );
                const pendingRows = tracking.rows.filter(
                  (r) => r.status !== 'submitted'
                );

                return (
                  <article
                    key={assignment.id}
                    className={`rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-slate-900 ${
                      isOverdue
                        ? 'border-rose-200 dark:border-rose-900/60'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {assignment.title}
                          </h2>
                          <StatusBadge status={assignment.submissionType} />
                          <StatusBadge
                            status={
                              assignment.status === 'draft'
                                ? 'draft'
                                : 'published'
                            }
                          />
                          {isOverdue && <StatusBadge status="overdue" />}
                        </div>

                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {assignment.description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              Deadline: {formatDateTime(assignment.deadline)}
                            </span>
                          </span>
                          <a
                            href={assignment.oneDriveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            <span>Open Drive Resource</span>
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {assignment.status === 'draft' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateAssignment(assignment.id, {
                                ...assignment,
                                status: 'published',
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <span>Publish</span>
                          </button>
                        )}
                        <Link
                          to={`/professor/assignments/${assignment.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedAssignmentId(
                              isExpanded ? null : assignment.id
                            )
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                        >
                          <span>
                            {isExpanded ? 'Hide Tracking' : 'View Tracking'}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Submission Tracking Summary */}
                    <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {tracking.submittedCount} of {tracking.expectedCount}{' '}
                          {tracking.unitLabel} submitted ({tracking.percentage}
                          %)
                        </span>
                        <span className="text-slate-600 dark:text-slate-400">
                          Total: {tracking.expectedCount} · Submitted:{' '}
                          {tracking.submittedCount} · Pending:{' '}
                          {tracking.pendingCount}
                        </span>
                      </div>
                      <ProgressBar
                        value={tracking.percentage}
                        label={`Submission tracking for ${assignment.title}`}
                        size="sm"
                      />
                    </div>

                    {/* Drill-Down Tracking List */}
                    {isExpanded && (
                      <div className="animate-fade-slide mt-4 space-y-3">
                        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200">
                            {assignment.submissionType === 'group'
                              ? `Group Submission Drill-Down (${tracking.expectedCount} groups)`
                              : `Student Submission Drill-Down (${tracking.expectedCount} students)`}
                          </div>

                          {tracking.rows.length === 0 ? (
                            <p className="p-4 text-xs text-slate-500 dark:text-slate-400">
                              {assignment.submissionType === 'group'
                                ? 'No course groups have been created yet.'
                                : 'No students are enrolled in this course yet.'}
                            </p>
                          ) : (
                            <div className="divide-y divide-slate-200 dark:divide-slate-800">
                              {submittedRows.length > 0 && (
                                <div className="bg-emerald-50/40 px-4 py-2 text-[11px] font-semibold tracking-wider text-emerald-800 uppercase dark:bg-emerald-950/30 dark:text-emerald-300">
                                  Submitted ({submittedRows.length})
                                </div>
                              )}
                              {submittedRows.map((row) =>
                                renderTrackingRow(row, assignment)
                              )}

                              {pendingRows.length > 0 && (
                                <div className="bg-amber-50/40 px-4 py-2 text-[11px] font-semibold tracking-wider text-amber-800 uppercase dark:bg-amber-950/30 dark:text-amber-300">
                                  Pending ({pendingRows.length})
                                </div>
                              )}
                              {pendingRows.map((row) =>
                                renderTrackingRow(row, assignment)
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <SubmissionDetailModal
        isOpen={Boolean(selectedSubmissionView)}
        onClose={handleCloseDetailModal}
        submission={selectedSubmissionView?.submission}
        assignment={selectedSubmissionView?.assignment}
        course={course}
      />

      <CourseFormModal
        isOpen={isCourseModalOpen}
        onClose={handleCloseCourseModal}
        editingCourse={course}
        existingCourses={courses}
        onSaveCourse={(values) => updateCourse(course.id, values)}
      />

      <ConfirmDialog
        isOpen={isDeleteCourseOpen}
        onClose={handleCloseDeleteCourse}
        onConfirm={handleConfirmDeleteCourse}
        title="Delete Course"
        message={`Are you sure you want to permanently delete "${course.code} — ${course.name}"? All assignments, groups, tasks, and submissions for this course will be removed everywhere.`}
        confirmLabel="Delete Course"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
