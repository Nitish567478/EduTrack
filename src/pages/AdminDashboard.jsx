import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  FolderCog,
  Plus,
  SearchX,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AdminSubmissionDetailModal from '../components/assignments/AdminSubmissionDetailModal';
import AssignmentCard from '../components/assignments/AssignmentCard';
import AssignmentFilters from '../components/assignments/AssignmentFilters';
import AssignmentForm from '../components/assignments/AssignmentForm';
import StatusBadge from '../components/assignments/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/dashboard/StatCard';
import { useApp } from '../context/AppContext';
import {
  calculateAdminAggregateMetrics,
  calculateAssignmentCompletion,
  getAssignedStudents,
  getStudentSubmissionRecord,
  getSubmissionReviewStatus,
  isAssignmentOverdueForAdmin,
} from '../utils/calculations';
import { formatTimestamp } from '../utils/dateUtils';

const ADMIN_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'overdue', label: 'Overdue' },
];

const SUBMISSION_REVIEW_FILTERS = [
  { value: 'all', label: 'All Students' },
  { value: 'pending_review', label: 'Pending Review' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'not_submitted', label: 'Not Submitted' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const {
    activeUser,
    users,
    studentUsers,
    visibleAssignments,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    markSubmissionReviewed,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDateAsc');
  const [reviewFilter, setReviewFilter] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedSubmissionTarget, setSelectedSubmissionTarget] =
    useState(null);

  const aggregateMetrics = useMemo(
    () => calculateAdminAggregateMetrics(visibleAssignments, activeUser.id),
    [visibleAssignments, activeUser.id]
  );

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = visibleAssignments.filter((assignment) => {
      if (query && !assignment.title.toLowerCase().includes(query)) {
        return false;
      }

      const completion = calculateAssignmentCompletion(assignment);
      const isCompleted =
        completion.totalAssignedStudents > 0 && completion.completion === 100;
      const isOverdue = isAssignmentOverdueForAdmin(assignment);

      if (statusFilter === 'completed') return isCompleted;
      if (statusFilter === 'in_progress') return !isCompleted;
      if (statusFilter === 'overdue') return isOverdue;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'dueDateDesc') {
        return b.dueDate.localeCompare(a.dueDate);
      }
      if (sortBy === 'titleAsc') {
        return a.title.localeCompare(b.title);
      }
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [visibleAssignments, searchQuery, statusFilter, sortBy]);

  // Scoped strictly to assignments authored by the logged-in Admin
  const submissionReviewRows = useMemo(() => {
    const rows = [];
    for (const assignment of visibleAssignments) {
      const assignedStudents = getAssignedStudents(assignment, users);
      for (const student of assignedStudents) {
        const record = getStudentSubmissionRecord(assignment, student.id);
        const reviewStatus = getSubmissionReviewStatus(record);
        rows.push({
          key: `${assignment.id}_${student.id}`,
          assignment,
          student,
          record,
          reviewStatus,
        });
      }
    }

    const filtered = rows.filter((row) => {
      if (reviewFilter === 'pending_review') {
        return (
          row.record.status === 'submitted' &&
          row.reviewStatus === 'pending_review'
        );
      }
      if (reviewFilter === 'reviewed') {
        return (
          row.record.status === 'submitted' && row.reviewStatus === 'reviewed'
        );
      }
      if (reviewFilter === 'not_submitted') {
        return row.record.status === 'not_submitted';
      }
      return true;
    });

    // Submitted items first, newest submissions near top
    return filtered.sort((a, b) => {
      if (a.record.status !== b.record.status) {
        return a.record.status === 'submitted' ? -1 : 1;
      }
      return (b.record.submittedAt || '').localeCompare(
        a.record.submittedAt || ''
      );
    });
  }, [visibleAssignments, users, reviewFilter]);

  const activeSubmissionModalData = useMemo(() => {
    if (!selectedSubmissionTarget) return null;
    const assignment = visibleAssignments.find(
      (a) => a.id === selectedSubmissionTarget.assignmentId
    );
    const student = users.find(
      (u) => u.id === selectedSubmissionTarget.studentId
    );
    if (!assignment || !student) return null;
    const record = getStudentSubmissionRecord(assignment, student.id);
    return { assignment, student, record };
  }, [selectedSubmissionTarget, visibleAssignments, users]);

  const handleOpenCreate = () => {
    setEditingAssignment(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (assignment) => {
    setEditingAssignment(assignment);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (formValues) => {
    if (editingAssignment) {
      return updateAssignment(editingAssignment.id, formValues);
    }
    return createAssignment(formValues);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteAssignment(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Admin Workspace — {activeUser.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create and manage assignments you authored, target student cohorts,
            and review student submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/assignments"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FolderCog className="h-4 w-4" aria-hidden="true" />
            <span>Manage Assignments</span>
          </Link>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Assignment</span>
          </button>
        </div>
      </div>

      <section
        aria-label="Admin assignment summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Assignments Created"
          value={aggregateMetrics.totalAssignments}
          subtext="Scoped to your account"
          icon={ClipboardList}
          accent="slate"
        />
        <StatCard
          label="Assigned Student Slots"
          value={aggregateMetrics.totalAssignedSlots}
          subtext="Across your assignments"
          icon={Users}
          accent="amber"
        />
        <StatCard
          label="Submissions Received"
          value={aggregateMetrics.totalSubmissionsReceived}
          subtext={`Out of ${aggregateMetrics.totalAssignedSlots} assigned slots`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Overall Completion"
          value={`${aggregateMetrics.overallCompletionRate}%`}
          subtext="Weighted across all assigned students"
          icon={TrendingUp}
          accent="indigo"
          progressValue={aggregateMetrics.overallCompletionRate}
        />
      </section>

      {visibleAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="You haven't created any assignments yet"
          description="Publish your first assignment and assign it to all students or a selected subset."
          actionLabel="Create Assignment"
          onAction={handleOpenCreate}
        />
      ) : (
        <>
          <div className="space-y-4">
            <AssignmentFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              filterOptions={ADMIN_FILTER_OPTIONS}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />

            {filteredAssignments.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No matching assignments"
                description="Try clearing your search query or switching the status filter."
                actionLabel="Clear Filters"
                onAction={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              />
            ) : (
              <section
                aria-label="Your created assignments"
                className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              >
                {filteredAssignments.map((assignment) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    mode="admin"
                    onReview={(item) =>
                      navigate(`/admin/assignments/${item.id}/review`)
                    }
                    onEdit={handleOpenEdit}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </section>
            )}
          </div>

          {/* Admin Submission Review Section */}
          <section
            aria-label="Student submission review"
            className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Submission Review
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Inspect student submissions for assignments you created and
                  mark work as reviewed.
                </p>
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter student submissions by review status"
              >
                {SUBMISSION_REVIEW_FILTERS.map((opt) => {
                  const active = reviewFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setReviewFilter(opt.value)}
                      aria-pressed={active}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {submissionReviewRows.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={SearchX}
                  title="No submissions match this filter"
                  description="Try switching to All Students to see every assigned student submission."
                  actionLabel="Show All Students"
                  onAction={() => setReviewFilter('all')}
                />
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                        <th scope="col" className="px-6 py-3.5">
                          Student
                        </th>
                        <th scope="col" className="px-6 py-3.5">
                          Assignment Title
                        </th>
                        <th scope="col" className="px-6 py-3.5">
                          Submission Status
                        </th>
                        <th scope="col" className="px-6 py-3.5">
                          Review Status
                        </th>
                        <th scope="col" className="px-6 py-3.5">
                          Submitted At
                        </th>
                        <th scope="col" className="px-6 py-3.5 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {submissionReviewRows.map(
                        ({ key, assignment, student, record, reviewStatus }) => {
                          const isSubmitted = record.status === 'submitted';
                          return (
                            <tr
                              key={key}
                              className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                            >
                              <td className="px-6 py-4">
                                <p className="font-medium text-slate-900 dark:text-slate-100">
                                  {student.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {student.email}
                                </p>
                              </td>
                              <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                                {assignment.title}
                              </td>
                              <td className="px-6 py-4">
                                <StatusBadge status={record.status} />
                              </td>
                              <td className="px-6 py-4">
                                {isSubmitted ? (
                                  <StatusBadge status={reviewStatus} />
                                ) : (
                                  <span className="text-xs text-slate-400 dark:text-slate-500">
                                    —
                                  </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
                                {record.submittedAt
                                  ? formatTimestamp(record.submittedAt)
                                  : 'Awaiting submission'}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedSubmissionTarget({
                                      assignmentId: assignment.id,
                                      studentId: student.id,
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                >
                                  <Eye
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>View Submission</span>
                                </button>
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile / Tablet Stacked Cards */}
                <div className="divide-y divide-slate-200 lg:hidden dark:divide-slate-800">
                  {submissionReviewRows.map(
                    ({ key, assignment, student, record, reviewStatus }) => {
                      const isSubmitted = record.status === 'submitted';
                      return (
                        <div key={key} className="space-y-2.5 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {student.name}
                              </p>
                              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {student.email}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              <StatusBadge status={record.status} />
                              {isSubmitted && (
                                <StatusBadge status={reviewStatus} />
                              )}
                            </div>
                          </div>

                          <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                            {assignment.title}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {record.submittedAt
                                ? formatTimestamp(record.submittedAt)
                                : 'Awaiting submission'}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedSubmissionTarget({
                                  assignmentId: assignment.id,
                                  studentId: student.id,
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View Submission</span>
                            </button>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </>
            )}
          </section>
        </>
      )}

      <AssignmentForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAssignment(null);
        }}
        onSubmit={handleFormSubmit}
        initialAssignment={editingAssignment}
        students={studentUsers}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Assignment?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This will permanently remove the assignment and all associated student submission records.`
            : ''
        }
        confirmLabel="Delete Assignment"
        cancelLabel="Cancel"
        variant="danger"
      />

      <AdminSubmissionDetailModal
        isOpen={Boolean(activeSubmissionModalData)}
        onClose={() => setSelectedSubmissionTarget(null)}
        assignment={activeSubmissionModalData?.assignment}
        student={activeSubmissionModalData?.student}
        record={activeSubmissionModalData?.record}
        onMarkReviewed={markSubmissionReviewed}
      />
    </div>
  );
}
