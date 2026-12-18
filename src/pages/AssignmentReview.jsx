import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Eye,
  FolderGit2,
  Globe,
  HardDrive,
  Pencil,
  Users,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminSubmissionDetailModal from '../components/assignments/AdminSubmissionDetailModal';
import AssignmentForm from '../components/assignments/AssignmentForm';
import StatusBadge from '../components/assignments/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import {
  calculateAssignmentCompletion,
  getAssignedStudents,
  getStudentSubmissionRecord,
  getSubmissionReviewStatus,
  isAssignmentOverdueForAdmin,
} from '../utils/calculations';
import { formatLocalDate, formatTimestamp } from '../utils/dateUtils';

function SubmissionLinks({ record }) {
  const hasAnyLink = record.githubUrl || record.liveUrl || record.driveUrl;

  return (
    <div className="space-y-2">
      {hasAnyLink && (
        <div className="flex flex-wrap gap-1.5">
          {record.githubUrl && (
            <a
              href={record.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-400"
            >
              <FolderGit2 className="h-3 w-3" aria-hidden="true" />
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
          {record.liveUrl ? (
            <a
              href={record.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-400"
            >
              <Globe className="h-3 w-3" aria-hidden="true" />
              <span>Live Site</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Globe className="h-3 w-3" aria-hidden="true" />
              <span>Live URL: Not provided</span>
            </span>
          )}
          {record.driveUrl && (
            <a
              href={record.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-400"
            >
              <HardDrive className="h-3 w-3" aria-hidden="true" />
              <span>Drive</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
      {record.description && (
        <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {record.description}
        </p>
      )}
    </div>
  );
}

export default function AssignmentReview() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const {
    users,
    studentUsers,
    visibleAssignments,
    updateAssignment,
    markSubmissionReviewed,
  } = useApp();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const assignment = visibleAssignments.find(
    (item) => item.id === assignmentId
  );

  const selectedModalData = useMemo(() => {
    if (!assignment || !selectedStudentId) return null;
    const student = users.find((u) => u.id === selectedStudentId);
    if (!student) return null;
    const record = getStudentSubmissionRecord(assignment, student.id);
    return { student, record };
  }, [assignment, selectedStudentId, users]);

  if (!assignment) {
    return (
      <EmptyState
        title="Assignment not found"
        description="This assignment does not exist, was deleted, or belongs to another admin."
        actionLabel="Back to Assignments"
        onAction={() => navigate('/admin/assignments')}
      />
    );
  }

  const assignedStudents = getAssignedStudents(assignment, users);
  const completionStats = calculateAssignmentCompletion(assignment);
  const isOverdue = isAssignmentOverdueForAdmin(assignment);
  const isCompleted =
    completionStats.totalAssignedStudents > 0 &&
    completionStats.completion === 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/admin/assignments')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Assignments</span>
        </button>

        <button
          type="button"
          onClick={() => setIsEditOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          <span>Edit Assignment</span>
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
                {assignment.title}
              </h1>
              <StatusBadge
                status={isCompleted ? 'completed' : 'in_progress'}
              />
              {isOverdue && <StatusBadge status="overdue" />}
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {assignment.description}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Due: {formatLocalDate(assignment.dueDate)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {completionStats.totalAssignedStudents} assigned student
              {completionStats.totalAssignedStudents === 1 ? '' : 's'}
            </span>
          </span>
          <a
            href={assignment.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:text-indigo-700 hover:underline focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <span>Open External Drive Folder</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-6 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Class Completion: {completionStats.completion}%
            </span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {completionStats.submittedStudents} submitted ·{' '}
              {completionStats.notSubmittedStudents} not submitted ·{' '}
              {completionStats.totalAssignedStudents} total
            </span>
          </div>
          <ProgressBar
            value={completionStats.completion}
            label={`Class completion for ${assignment.title}`}
            size="md"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Assigned Student Submissions
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Review submitted links, descriptions, and mark each student&apos;s
            submission as reviewed.
          </p>
        </div>

        {assignedStudents.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No students assigned"
              description="Edit this assignment to target one or more students."
              actionLabel="Edit Assignment"
              onAction={() => setIsEditOpen(true)}
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                    <th scope="col" className="px-6 py-3.5">
                      Student
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Review Status
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Submitted Details &amp; Links
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Confirmed At
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {assignedStudents.map((student) => {
                    const record = getStudentSubmissionRecord(
                      assignment,
                      student.id
                    );
                    const isSubmitted = record.status === 'submitted';
                    const reviewStatus = getSubmissionReviewStatus(record);

                    return (
                      <tr
                        key={student.id}
                        className="align-top transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-4">
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {student.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {student.email}
                          </p>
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
                        <td className="px-6 py-4">
                          {isSubmitted ? (
                            <SubmissionLinks record={record} />
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              Awaiting student submission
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
                            onClick={() => setSelectedStudentId(student.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Submission</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Stacked Cards */}
            <div className="divide-y divide-slate-200 lg:hidden dark:divide-slate-800">
              {assignedStudents.map((student) => {
                const record = getStudentSubmissionRecord(
                  assignment,
                  student.id
                );
                const isSubmitted = record.status === 'submitted';
                const reviewStatus = getSubmissionReviewStatus(record);

                return (
                  <div key={student.id} className="space-y-3 p-4">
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
                        {isSubmitted && <StatusBadge status={reviewStatus} />}
                      </div>
                    </div>

                    {isSubmitted && (
                      <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                        <SubmissionLinks record={record} />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {record.submittedAt
                          ? `Confirmed ${formatTimestamp(record.submittedAt)}`
                          : 'Awaiting submission'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(student.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Submission</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <AssignmentForm
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={(formValues) => updateAssignment(assignment.id, formValues)}
        initialAssignment={assignment}
        students={studentUsers}
      />

      <AdminSubmissionDetailModal
        isOpen={Boolean(selectedModalData)}
        onClose={() => setSelectedStudentId(null)}
        assignment={assignment}
        student={selectedModalData?.student}
        record={selectedModalData?.record}
        onMarkReviewed={markSubmissionReviewed}
      />
    </div>
  );
}
