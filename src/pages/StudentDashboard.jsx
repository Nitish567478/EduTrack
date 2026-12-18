import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  SearchX,
  TrendingUp,
} from 'lucide-react';
import AssignmentCard from '../components/assignments/AssignmentCard';
import AssignmentFilters from '../components/assignments/AssignmentFilters';
import StudentSubmissionModal from '../components/assignments/StudentSubmissionModal';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/dashboard/StatCard';
import { useApp } from '../context/AppContext';
import {
  calculateStudentProgress,
  getStudentSubmissionStatus,
  isAssignmentOverdueForStudent,
} from '../utils/calculations';

const STUDENT_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'not_submitted', label: 'Not Submitted' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'overdue', label: 'Overdue' },
];

export default function StudentDashboard() {
  const { activeUser, visibleAssignments, confirmStudentSubmission } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDateAsc');
  const [submissionTarget, setSubmissionTarget] = useState(null);

  const progressStats = useMemo(
    () => calculateStudentProgress(visibleAssignments, activeUser.id),
    [visibleAssignments, activeUser.id]
  );

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = visibleAssignments.filter((assignment) => {
      if (query && !assignment.title.toLowerCase().includes(query)) {
        return false;
      }
      const status = getStudentSubmissionStatus(assignment, activeUser.id);
      const overdue = isAssignmentOverdueForStudent(assignment, activeUser.id);

      if (statusFilter === 'submitted') return status === 'submitted';
      if (statusFilter === 'not_submitted') return status === 'not_submitted';
      if (statusFilter === 'overdue') return overdue;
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
  }, [visibleAssignments, activeUser.id, searchQuery, statusFilter, sortBy]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Welcome back, {activeUser.name}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Review your assigned coursework, open external Drive links, provide
          your submission links, and confirm completed work.
        </p>
      </div>

      <section
        aria-label="Student submission summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Total Assigned"
          value={progressStats.totalAssigned}
          subtext="Assignments assigned to you"
          icon={ClipboardList}
          accent="slate"
        />
        <StatCard
          label="Submitted"
          value={progressStats.submittedCount}
          subtext={`${progressStats.submittedCount} of ${progressStats.totalAssigned} submitted`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Not Submitted"
          value={progressStats.notSubmittedCount}
          subtext="Pending confirmation"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Overall Progress"
          value={`${progressStats.progress}%`}
          subtext={`${progressStats.submittedCount} of ${progressStats.totalAssigned} completed`}
          icon={TrendingUp}
          accent="indigo"
          progressValue={progressStats.progress}
        />
      </section>

      {visibleAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments assigned yet"
          description="You currently have no assignments assigned to your account. Check back once an admin publishes coursework for you."
        />
      ) : (
        <>
          <AssignmentFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            filterOptions={STUDENT_FILTER_OPTIONS}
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
              aria-label="Assigned assignments"
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {filteredAssignments.map((assignment) => (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  mode="student"
                  studentId={activeUser.id}
                  onOpenSubmitConfirm={setSubmissionTarget}
                />
              ))}
            </section>
          )}
        </>
      )}

      <StudentSubmissionModal
        isOpen={Boolean(submissionTarget)}
        assignment={submissionTarget}
        onClose={() => setSubmissionTarget(null)}
        onConfirmSubmission={confirmStudentSubmission}
      />
    </div>
  );
}
