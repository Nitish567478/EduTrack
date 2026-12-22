import { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  FileText,
  Search,
  SearchX,
  Upload,
  UsersRound,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AssignmentDetailsModal from '../../components/assignments/AssignmentDetailsModal';
import GroupSubmissionModal from '../../components/assignments/GroupSubmissionModal';
import IndividualSubmissionModal from '../../components/assignments/IndividualSubmissionModal';
import StatusBadge from '../../components/assignments/StatusBadge';
import SubmissionDetailModal from '../../components/assignments/SubmissionDetailModal';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';
import { useApp } from '../../context/AppContext';
import {
  calculateStudentCourseProgress,
  getGroupAck,
  getGroupSubmission,
  getIndividualAck,
  getIndividualSubmission,
  getPublishedAssignmentsForCourse,
  getStudentGroupInCourse,
  isAssignmentAcknowledgedForStudent,
  isAssignmentOverdueForStudent,
} from '../../utils/calculations';
import { formatDateTime, formatTimestamp } from '../../utils/dateUtils';

export default function StudentCourseAssignments() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    activeUser,
    users,
    courses,
    assignments,
    groups,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions,
    submitIndividualAssignment,
    submitGroupAssignment,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeSubmissionModal, setActiveSubmissionModal] = useState(null); // { assignment, mode: 'individual' | 'group' }
  const [viewingSubmission, setViewingSubmission] = useState(null); // { submission, assignment }
  const [viewingAssignmentDetails, setViewingAssignmentDetails] = useState(null); // { assignment, isSubmitted, isOverdue }

  const userById = useMemo(
    () => new Map(users.map((u) => [u.id, u])),
    [users]
  );

  const course = courses.find((c) => c.id === courseId);
  const isEnrolled =
    course &&
    Array.isArray(course.studentIds) &&
    course.studentIds.includes(activeUser.id);

  const courseAssignments = useMemo(
    () => getPublishedAssignmentsForCourse(assignments, courseId),
    [assignments, courseId]
  );

  const studentGroup = useMemo(
    () => getStudentGroupInCourse(groups, courseId, activeUser.id),
    [groups, courseId, activeUser.id]
  );

  const studentGroupMembers = useMemo(() => {
    if (!studentGroup) return [];
    return (studentGroup.memberIds || [])
      .map((id) => userById.get(id))
      .filter(Boolean);
  }, [studentGroup, userById]);

  const progressStats = useMemo(
    () =>
      calculateStudentCourseProgress(
        courseAssignments,
        activeUser.id,
        groups,
        individualAcks,
        groupAcks,
        individualSubmissions,
        groupSubmissions
      ),
    [
      courseAssignments,
      activeUser.id,
      groups,
      individualAcks,
      groupAcks,
      individualSubmissions,
      groupSubmissions,
    ]
  );

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courseAssignments
      .filter((assignment) => {
        if (query && !assignment.title.toLowerCase().includes(query)) {
          return false;
        }
        const completed = isAssignmentAcknowledgedForStudent(
          assignment,
          activeUser.id,
          groups,
          individualAcks,
          groupAcks,
          individualSubmissions,
          groupSubmissions
        );
        const overdue = isAssignmentOverdueForStudent(
          assignment,
          activeUser.id,
          groups,
          individualAcks,
          groupAcks,
          new Date(),
          individualSubmissions,
          groupSubmissions
        );
        if (statusFilter === 'pending') return !completed;
        if (statusFilter === 'submitted') return completed;
        if (statusFilter === 'overdue') return overdue;
        if (statusFilter === 'individual') {
          return assignment.submissionType === 'individual';
        }
        if (statusFilter === 'group') {
          return assignment.submissionType === 'group';
        }
        return true;
      })
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [
    courseAssignments,
    searchQuery,
    statusFilter,
    activeUser.id,
    groups,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions,
  ]);

  const handleCloseSubmissionModal = useCallback(() => {
    setActiveSubmissionModal(null);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setViewingSubmission(null);
  }, []);

  const handleCloseAssignmentDetails = useCallback(() => {
    setViewingAssignmentDetails(null);
  }, []);

  if (!course || !isEnrolled) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Course not found"
        description="This course does not exist or you are not enrolled in it."
        actionLabel="Back to Student Dashboard"
        onAction={() => navigate('/student')}
      />
    );
  }

  const professor = userById.get(course.professorId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/student"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My Courses</span>
        </Link>

        <Link
          to={`/student/courses/${course.id}/groups`}
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
        >
          <UsersRound className="h-4 w-4" aria-hidden="true" />
          <span>
            {studentGroup
              ? `Course Group: ${studentGroup.name}`
              : 'Create or Join Group'}
          </span>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            {course.code}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {course.semester} · {professor?.name || 'Professor'}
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

        <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Course Completion: {progressStats.percentage}%
            </span>
            <span className="text-slate-600 dark:text-slate-400">
              {progressStats.completed} of {progressStats.total} submitted ·{' '}
              {progressStats.pending} pending
            </span>
          </div>
          <ProgressBar
            value={progressStats.percentage}
            label={`Completion for ${course.name}`}
            size="md"
          />
        </div>
      </section>

      {courseAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments published yet"
          description="Your professor has not added any assignments to this course yet."
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
            <div className="relative flex-1 lg:max-w-xs">
              <label htmlFor="student-assignment-search" className="sr-only">
                Search assignments
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="student-assignment-search"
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
              aria-label="Filter assignments"
            >
              {[
                { value: 'all', label: 'All' },
                { value: 'pending', label: 'Pending' },
                { value: 'submitted', label: 'Submitted' },
                { value: 'overdue', label: 'Overdue' },
                { value: 'individual', label: 'Individual' },
                { value: 'group', label: 'Group' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  aria-pressed={statusFilter === opt.value}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    statusFilter === opt.value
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
                setStatusFilter('all');
              }}
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredAssignments.map((assignment) => {
                const isGroupType = assignment.submissionType === 'group';
                const individualSubmission = !isGroupType
                  ? getIndividualSubmission(
                      individualSubmissions,
                      assignment.id,
                      activeUser.id
                    )
                  : null;
                const individualAck = !isGroupType
                  ? getIndividualAck(individualAcks, assignment.id, activeUser.id)
                  : null;

                const groupSubmission =
                  isGroupType && studentGroup
                    ? getGroupSubmission(
                        groupSubmissions,
                        assignment.id,
                        studentGroup.id
                      )
                    : null;
                const groupAck =
                  isGroupType && studentGroup
                    ? getGroupAck(groupAcks, assignment.id, studentGroup.id)
                    : null;

                const activeSubmission = individualSubmission || groupSubmission;
                const isSubmitted = Boolean(
                  individualSubmission ||
                    individualAck ||
                    groupSubmission ||
                    groupAck
                );
                const isOverdue = isAssignmentOverdueForStudent(
                  assignment,
                  activeUser.id,
                  groups,
                  individualAcks,
                  groupAcks,
                  new Date(),
                  individualSubmissions,
                  groupSubmissions
                );

                const groupLeader = studentGroup
                  ? userById.get(studentGroup.leaderId)
                  : null;
                const groupSubmitterName =
                  groupSubmission?.leaderName ||
                  (groupAck
                    ? userById.get(groupAck.acknowledgedBy)?.name
                    : null) ||
                  groupLeader?.name ||
                  'Group Leader';
                const groupSubmittedTimestamp =
                  groupSubmission?.submittedAt || groupAck?.acknowledgedAt;
                const isGroupLeader =
                  Boolean(studentGroup) &&
                  studentGroup.leaderId === activeUser.id;

                return (
                  <article
                    key={assignment.id}
                    className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-slate-900 ${
                      isOverdue
                        ? 'border-rose-300 ring-1 ring-rose-200/70 dark:border-rose-800/80 dark:ring-rose-900/50'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                          {assignment.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={assignment.submissionType} />
                          <StatusBadge
                            status={isSubmitted ? 'submitted' : 'pending'}
                          />
                          {isOverdue && <StatusBadge status="overdue" />}
                        </div>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {assignment.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            isOverdue
                              ? 'font-semibold text-rose-700 dark:text-rose-400'
                              : ''
                          }`}
                        >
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
                          <span>Open Drive Link</span>
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>

                      {/* Individual Submitted Status Banner */}
                      {!isGroupType && isSubmitted && (
                        <div className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-medium">
                              <CheckCircle2
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                Submitted on{' '}
                                {formatTimestamp(
                                  individualSubmission?.submittedAt ||
                                    individualAck?.acknowledgedAt
                                )}
                              </span>
                            </span>
                            {individualSubmission?.submissionId && (
                              <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 dark:bg-slate-900/80 dark:text-emerald-300">
                                {individualSubmission.submissionId}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Ungrouped Student Alert */}
                      {isGroupType && !studentGroup && (
                        <div
                          role="alert"
                          className="mt-4 space-y-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
                        >
                          <div className="flex items-start gap-2 font-medium">
                            <AlertTriangle
                              className="mt-0.5 h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              You are not part of any group. Create or join one
                              to submit this assignment.
                            </span>
                          </div>
                          <Link
                            to={`/student/courses/${course.id}/groups`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                          >
                            <UsersRound
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Create or Join Group</span>
                          </Link>
                        </div>
                      )}

                      {/* Group Info & Shared Submission Banner */}
                      {isGroupType && studentGroup && (
                        <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Group: {studentGroup.name}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              Leader: {groupLeader?.name || 'Unknown'}
                            </span>
                          </div>

                          {isSubmitted ? (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  Submitted by {groupSubmitterName} on{' '}
                                  {formatTimestamp(groupSubmittedTimestamp)}
                                </span>
                              </span>
                              {groupSubmission?.submissionId && (
                                <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 dark:bg-slate-900/80 dark:text-emerald-300">
                                  {groupSubmission.submissionId}
                                </span>
                              )}
                            </div>
                          ) : !isGroupLeader ? (
                            <p className="text-slate-600 dark:text-slate-400">
                              Only your group leader (
                              <strong className="text-slate-800 dark:text-slate-200">
                                {groupLeader?.name}
                              </strong>
                              ) can submit and acknowledge this group
                              assignment.
                            </p>
                          ) : null}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setViewingAssignmentDetails({
                              assignment,
                              isSubmitted,
                              isOverdue,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Details</span>
                        </button>

                        <a
                          href={assignment.oneDriveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300"
                        >
                          <span>Open Drive Link</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isSubmitted && activeSubmission && (
                          <button
                            type="button"
                            onClick={() =>
                              setViewingSubmission({
                                submission: activeSubmission,
                                assignment,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Submission</span>
                          </button>
                        )}

                        {!isGroupType && !isSubmitted && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSubmissionModal({
                                assignment,
                                mode: 'individual',
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                          >
                            <Upload className="h-4 w-4" aria-hidden="true" />
                            <span>Submit Assignment</span>
                          </button>
                        )}

                        {isGroupType &&
                          studentGroup &&
                          isGroupLeader &&
                          !isSubmitted && (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveSubmissionModal({
                                  assignment,
                                  mode: 'group',
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-violet-700"
                            >
                              <Upload className="h-4 w-4" aria-hidden="true" />
                              <span>Submit Assignment</span>
                            </button>
                          )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Individual Assignment Submission Modal */}
      <IndividualSubmissionModal
        isOpen={activeSubmissionModal?.mode === 'individual'}
        onClose={handleCloseSubmissionModal}
        student={activeUser}
        course={course}
        assignment={activeSubmissionModal?.assignment}
        onSubmitIndividual={submitIndividualAssignment}
      />

      {/* Group Assignment Submission Modal (Leader Only) */}
      <GroupSubmissionModal
        isOpen={activeSubmissionModal?.mode === 'group'}
        onClose={handleCloseSubmissionModal}
        leader={activeUser}
        group={studentGroup}
        members={studentGroupMembers}
        course={course}
        assignment={activeSubmissionModal?.assignment}
        onSubmitGroup={submitGroupAssignment}
      />

      {/* Read-only Assignment Details Modal */}
      <AssignmentDetailsModal
        isOpen={Boolean(viewingAssignmentDetails)}
        onClose={handleCloseAssignmentDetails}
        assignment={viewingAssignmentDetails?.assignment}
        course={course}
        professor={professor}
        isSubmitted={viewingAssignmentDetails?.isSubmitted}
        isOverdue={viewingAssignmentDetails?.isOverdue}
      />

      {/* Read-only Inspection of Saved Submission */}
      <SubmissionDetailModal
        isOpen={Boolean(viewingSubmission)}
        onClose={handleCloseDetailModal}
        submission={viewingSubmission?.submission}
        assignment={viewingSubmission?.assignment}
        course={course}
        title="Submitted Project Details"
      />
    </div>
  );
}
