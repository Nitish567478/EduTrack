import { useCallback, useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
} from 'lucide-react';
import AssignmentDetailsModal from '../assignments/AssignmentDetailsModal';
import StatusBadge from '../assignments/StatusBadge';
import ProgressBar from '../common/ProgressBar';
import GroupTaskModal from './GroupTaskModal';
import {
  calculateGroupProjectProgress,
  calculateMemberContribution,
  getGroupAck,
  getGroupSubmission,
} from '../../utils/calculations';
import { formatDateTime, formatTimestamp } from '../../utils/dateUtils';

export default function GroupWorkspacePanel({
  activeUser,
  group,
  course,
  professor,
  members = [],
  courseAssignments = [],
  groupTasks = [],
  groupNotifications = [],
  groupSubmissions = [],
  groupAcks = [],
  userById,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onCreateTask,
  onUpdateTaskDetails,
  onDeleteTask,
  onUpdateTaskProgress,
}) {
  const [selectedAssignmentModal, setSelectedAssignmentModal] = useState(null);
  const [taskModalState, setTaskModalState] = useState({
    isOpen: false,
    editingTask: null,
  });
  const [progressDrafts, setProgressDrafts] = useState({});

  const isLeader = group.leaderId === activeUser.id;
  const tasksForGroup = groupTasks.filter((t) => t.groupId === group.id);
  const overallProgress = calculateGroupProjectProgress(tasksForGroup);

  const notificationsForLeader = isLeader
    ? groupNotifications.filter(
        (n) => n.groupId === group.id && n.leaderId === activeUser.id
      )
    : [];
  const unreadNotifCount = notificationsForLeader.filter((n) => !n.read).length;

  const selectedAssignment =
    (group.assignmentId &&
      courseAssignments.find((a) => a.id === group.assignmentId)) ||
    courseAssignments.find((a) => a.submissionType === 'group') ||
    courseAssignments[0] ||
    null;

  const selectedSubmission = selectedAssignment
    ? getGroupSubmission(groupSubmissions, selectedAssignment.id, group.id)
    : null;
  const selectedAck = selectedAssignment
    ? getGroupAck(groupAcks, selectedAssignment.id, group.id)
    : null;
  const isSelectedSubmitted = Boolean(selectedSubmission || selectedAck);

  const handleCloseDetails = useCallback(() => {
    setSelectedAssignmentModal(null);
  }, []);

  const handleCloseTaskModal = useCallback(() => {
    setTaskModalState({ isOpen: false, editingTask: null });
  }, []);

  const handleSaveTask = (values, editingTask) => {
    if (editingTask) {
      return onUpdateTaskDetails(editingTask.id, values);
    }
    return onCreateTask(group.id, values);
  };

  const getNoteValue = (task) =>
    progressDrafts[task.id] !== undefined
      ? progressDrafts[task.id]
      : task.progressNote || '';

  return (
    <div className="space-y-6">
      {/* 1. Group Leader Join Notifications (Privacy-safe: Name only, zero emails) */}
      {isLeader && (
        <section
          aria-label="Group leader notifications"
          className="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Group Member Notifications
              </h3>
              {unreadNotifCount > 0 && (
                <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white">
                  {unreadNotifCount} new
                </span>
              )}
            </div>

            {unreadNotifCount > 0 && (
              <button
                type="button"
                onClick={() => onMarkAllNotificationsRead(group.id)}
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Mark all as read
              </button>
            )}
          </div>

          {notificationsForLeader.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              No member join notifications yet. When a classmate joins your
              group, an alert will appear here.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {notificationsForLeader.map((notif) => (
                <li
                  key={notif.id}
                  className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border p-3 text-xs ${
                    notif.read
                      ? 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40'
                      : 'border-indigo-200 bg-indigo-50/70 dark:border-indigo-800/70 dark:bg-indigo-950/40'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {notif.studentName} has joined your group for{' '}
                      {notif.assignmentName}.
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      Student: <strong>{notif.studentName}</strong> · Group:{' '}
                      <strong>{notif.groupName}</strong> · Assignment:{' '}
                      <strong>{notif.assignmentName}</strong>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Joined on {formatTimestamp(notif.joinedAt)}
                    </p>
                  </div>

                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(notif.id)}
                      className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                    >
                      Mark Read
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* 2. Selected Assignment Overview & View Assignments Section */}
      <section
        aria-label="Group course assignments"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              View Assignments ({course.code})
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {courseAssignments.length} published assignment
            {courseAssignments.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Highlighted Working Assignment & Submission Status */}
        {selectedAssignment && (
          <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50/50 p-3.5 text-xs dark:border-violet-800/70 dark:bg-violet-950/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-violet-900 dark:text-violet-200">
                Active Group Assignment: {selectedAssignment.title}
              </span>
              <StatusBadge
                status={isSelectedSubmitted ? 'submitted' : 'pending'}
              />
            </div>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              Project Deadline: {formatDateTime(selectedAssignment.deadline)}
              {isSelectedSubmitted
                ? ` · Submitted by ${selectedSubmission?.leaderName || userById.get(group.leaderId)?.name || 'Group Leader'} on ${formatTimestamp(selectedSubmission?.submittedAt || selectedAck?.acknowledgedAt)}`
                : ' · Submission Pending'}
            </p>
          </div>
        )}

        {courseAssignments.length === 0 ? (
          <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            No assignments are available for this course yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {courseAssignments.map((assignment) => {
              const isWorkingOn = selectedAssignment?.id === assignment.id;
              const sub = getGroupSubmission(
                groupSubmissions,
                assignment.id,
                group.id
              );
              const ack = getGroupAck(groupAcks, assignment.id, group.id);
              const done = Boolean(sub || ack);

              return (
                <div
                  key={assignment.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                    isWorkingOn
                      ? 'border-indigo-300 bg-indigo-50/30 dark:border-indigo-700 dark:bg-indigo-950/20'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/40'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {assignment.title}
                      </h4>
                      <StatusBadge status={assignment.submissionType} />
                      {assignment.submissionType === 'group' && (
                        <StatusBadge status={done ? 'submitted' : 'pending'} />
                      )}
                      {isWorkingOn && (
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                          Working Assignment
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {assignment.description}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <span>Deadline: {formatDateTime(assignment.deadline)}</span>
                      </span>
                      <span>
                        Professor: {professor?.name || 'Instructor'}
                      </span>
                      <span className="font-mono">ID: {assignment.id}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedAssignmentModal(assignment)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Details</span>
                    </button>

                    <a
                      href={assignment.oneDriveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      <span>Drive Link</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Contribution Tracking & Overall Project Progress */}
      <section
        aria-label="Member contribution tracking"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Contribution Tracking &amp; Project Progress
            </h3>
          </div>
          <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            Overall Progress: {overallProgress.percentage}%
          </span>
        </div>

        <div className="mt-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Overall Project Progress: {overallProgress.percentage}%
            </span>
            <span className="text-slate-600 dark:text-slate-400">
              {overallProgress.completed} completed ·{' '}
              {overallProgress.inProgress} in progress ·{' '}
              {overallProgress.pending} pending (of {overallProgress.total} total)
            </span>
          </div>
          <ProgressBar
            value={overallProgress.percentage}
            label="Overall group project progress"
            size="md"
          />
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {members.map((member) => {
            const contrib = calculateMemberContribution(
              tasksForGroup,
              member.id
            );
            const isMemberLeader = member.id === group.leaderId;
            return (
              <div
                key={member.id}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {member.name}
                      {member.id === activeUser.id ? ' (You)' : ''}
                    </span>
                    {isMemberLeader && <StatusBadge status="leader" />}
                  </div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {contrib.percentage}%
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-4 gap-2 text-center text-[11px]">
                  <div className="rounded-lg bg-slate-50 p-1.5 dark:bg-slate-800/60">
                    <p className="text-slate-500 dark:text-slate-400">
                      Assigned
                    </p>
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      {contrib.assignedCount}
                    </p>
                  </div>
                  <div className="rounded-lg bg-emerald-50/70 p-1.5 dark:bg-emerald-950/30">
                    <p className="text-emerald-700 dark:text-emerald-300">
                      Completed
                    </p>
                    <p className="font-bold text-emerald-800 dark:text-emerald-200">
                      {contrib.completedCount}
                    </p>
                  </div>
                  <div className="rounded-lg bg-sky-50/70 p-1.5 dark:bg-sky-950/30">
                    <p className="text-sky-700 dark:text-sky-300">
                      In Progress
                    </p>
                    <p className="font-bold text-sky-800 dark:text-sky-200">
                      {contrib.inProgressCount}
                    </p>
                  </div>
                  <div className="rounded-lg bg-amber-50/70 p-1.5 dark:bg-amber-950/30">
                    <p className="text-amber-800 dark:text-amber-300">
                      Pending
                    </p>
                    <p className="font-bold text-amber-900 dark:text-amber-200">
                      {contrib.pendingCount}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <ProgressBar
                    value={contrib.percentage}
                    label={`Contribution progress for ${member.name}`}
                    size="sm"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Project Tasks & Member Progress Updates */}
      <section
        aria-label="Group project tasks"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Assigned Project Tasks
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Group leaders assign tasks and set deadlines; assigned members
              update their own progress status.
            </p>
          </div>

          {isLeader && (
            <button
              type="button"
              onClick={() =>
                setTaskModalState({ isOpen: true, editingTask: null })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Assign Task</span>
            </button>
          )}
        </div>

        {tasksForGroup.length === 0 ? (
          <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            No project tasks assigned yet.
            {isLeader
              ? ' Click "Assign Task" above to delegate tasks to group members.'
              : ' Your group leader can create and assign tasks here.'}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {tasksForGroup.map((task) => {
              const assignee = userById.get(task.assignedTo);
              const isAssignedToMe = task.assignedTo === activeUser.id;
              const isDone = task.status === 'completed';

              return (
                <article
                  key={task.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {task.title}
                        </h4>
                        <StatusBadge status={task.status} />
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {task.description}
                      </p>
                      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          Assigned to:{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {assignee?.name || 'Member'}
                            {isAssignedToMe ? ' (You)' : ''}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          <span>Due: {formatDateTime(task.deadline)}</span>
                        </span>
                      </p>
                    </div>

                    {isLeader && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setTaskModalState({
                              isOpen: true,
                              editingTask: task,
                            })
                          }
                          aria-label={`Edit task ${task.title}`}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Delete task ${task.title}`}
                          className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:bg-slate-900 dark:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {task.progressNote && !isAssignedToMe && (
                    <p className="mt-2.5 rounded-lg bg-white px-3 py-2 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      <span className="font-semibold">Progress Update: </span>
                      {task.progressNote}
                    </p>
                  )}

                  {isAssignedToMe ? (
                    <div className="mt-3 space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-700">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={`task-status-${task.id}`}
                          className="text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Update Status:
                        </label>
                        <select
                          id={`task-status-${task.id}`}
                          value={task.status}
                          onChange={(e) =>
                            onUpdateTaskProgress(task.id, {
                              status: e.target.value,
                              progressNote: getNoteValue(task),
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>

                        {!isDone && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateTaskProgress(task.id, {
                                status: 'completed',
                                progressNote: getNoteValue(task),
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Mark Completed</span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          aria-label={`Progress update for ${task.title}`}
                          value={getNoteValue(task)}
                          onChange={(e) =>
                            setProgressDrafts((prev) => ({
                              ...prev,
                              [task.id]: e.target.value,
                            }))
                          }
                          placeholder="Add progress update note..."
                          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTaskProgress(task.id, {
                              status: task.status,
                              progressNote: getNoteValue(task),
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          Save Update
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-[11px] text-slate-500 italic dark:text-slate-400">
                      Only {assignee?.name || 'the assigned member'} can update
                      this task&apos;s status.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <AssignmentDetailsModal
        isOpen={Boolean(selectedAssignmentModal)}
        onClose={handleCloseDetails}
        assignment={selectedAssignmentModal}
        course={course}
        professor={professor}
      />

      <GroupTaskModal
        isOpen={taskModalState.isOpen}
        onClose={handleCloseTaskModal}
        editingTask={taskModalState.editingTask}
        members={members}
        onSaveTask={handleSaveTask}
      />
    </div>
  );
}
