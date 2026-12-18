import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ClipboardList,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  SearchX,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AssignmentFilters from '../components/assignments/AssignmentFilters';
import AssignmentForm from '../components/assignments/AssignmentForm';
import StatusBadge from '../components/assignments/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import {
  calculateAssignmentCompletion,
  isAssignmentOverdueForAdmin,
} from '../utils/calculations';
import { formatLocalDate } from '../utils/dateUtils';

const ADMIN_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'overdue', label: 'Overdue' },
];

export default function AdminAssignmentManagement() {
  const navigate = useNavigate();
  const {
    activeUser,
    studentUsers,
    visibleAssignments,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDateAsc');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Admin Dashboard</span>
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

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Assignment Management
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Create, edit, delete, and manage student audiences for assignments
          authored by {activeUser.name}.
        </p>
      </div>

      {visibleAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments created yet"
          description="Create your first assignment and target all students or a selected cohort."
          actionLabel="Create Assignment"
          onAction={handleOpenCreate}
        />
      ) : (
        <>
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
            <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
              {/* Desktop / Tablet Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                      <th scope="col" className="px-6 py-3.5">
                        Assignment
                      </th>
                      <th scope="col" className="px-6 py-3.5">
                        Due Date
                      </th>
                      <th scope="col" className="px-6 py-3.5">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3.5">
                        Completion
                      </th>
                      <th scope="col" className="px-6 py-3.5 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredAssignments.map((assignment) => {
                      const stats = calculateAssignmentCompletion(assignment);
                      const isOverdue = isAssignmentOverdueForAdmin(assignment);
                      const isCompleted =
                        stats.totalAssignedStudents > 0 &&
                        stats.completion === 100;

                      return (
                        <tr
                          key={assignment.id}
                          className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                        >
                          <td className="max-w-xs px-6 py-4">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {assignment.title}
                            </p>
                            <a
                              href={assignment.driveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                              <span>Drive Link</span>
                              <ExternalLink
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </a>
                          </td>
                          <td className="px-6 py-4 text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                            {formatLocalDate(assignment.dueDate)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              <StatusBadge
                                status={
                                  isCompleted ? 'completed' : 'in_progress'
                                }
                              />
                              {isOverdue && <StatusBadge status="overdue" />}
                            </div>
                          </td>
                          <td className="min-w-[180px] px-6 py-4">
                            <div className="mb-1 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                {stats.completion}%
                              </span>
                              <span>
                                {stats.submittedStudents}/
                                {stats.totalAssignedStudents}
                              </span>
                            </div>
                            <ProgressBar
                              value={stats.completion}
                              label={`Completion for ${assignment.title}`}
                              size="sm"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(
                                    `/admin/assignments/${assignment.id}/review`
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Review</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(assignment)}
                                aria-label={`Edit ${assignment.title}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                              >
                                <Pencil
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(assignment)}
                                aria-label={`Delete ${assignment.title}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
                              >
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Stacked Cards */}
              <div className="divide-y divide-slate-200 lg:hidden dark:divide-slate-800">
                {filteredAssignments.map((assignment) => {
                  const stats = calculateAssignmentCompletion(assignment);
                  const isOverdue = isAssignmentOverdueForAdmin(assignment);
                  const isCompleted =
                    stats.totalAssignedStudents > 0 &&
                    stats.completion === 100;

                  return (
                    <div key={assignment.id} className="space-y-3 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {assignment.title}
                          </h2>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Due: {formatLocalDate(assignment.dueDate)} ·{' '}
                            {stats.submittedStudents}/
                            {stats.totalAssignedStudents} submitted (
                            {stats.completion}%)
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <StatusBadge
                            status={isCompleted ? 'completed' : 'in_progress'}
                          />
                          {isOverdue && <StatusBadge status="overdue" />}
                        </div>
                      </div>

                      <ProgressBar
                        value={stats.completion}
                        label={`Completion for ${assignment.title}`}
                        size="sm"
                      />

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/admin/assignments/${assignment.id}/review`
                            )
                          }
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Review</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(assignment)}
                          aria-label={`Edit ${assignment.title}`}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(assignment)}
                          aria-label={`Delete ${assignment.title}`}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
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
    </div>
  );
}
