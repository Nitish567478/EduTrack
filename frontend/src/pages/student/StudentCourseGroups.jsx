import { useCallback, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Crown,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  Users,
  UsersRound,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../../components/assignments/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import EditGroupModal from '../../components/groups/EditGroupModal';
import GroupWorkspacePanel from '../../components/groups/GroupWorkspacePanel';
import { useApp } from '../../context/AppContext';
import {
  getGroupsForCourse,
  getPublishedAssignmentsForCourse,
  getStudentGroupInCourse,
} from '../../utils/calculations';
import { getCourseMaxGroupMembers } from '../../utils/idGenerators';
import { validateGroupForm } from '../../utils/validators';

export default function StudentCourseGroups() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    activeUser,
    users,
    courses,
    assignments,
    groups,
    groupTasks,
    groupNotifications,
    groupSubmissions,
    groupAcks,
    createGroup,
    updateGroup,
    deleteGroup,
    joinGroup,
    markGroupNotificationRead,
    markAllGroupNotificationsRead,
    createGroupTask,
    updateGroupTaskDetails,
    deleteGroupTask,
    updateGroupTaskProgress,
  } = useApp();

  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const userById = useMemo(
    () => new Map(users.map((u) => [u.id, u])),
    [users]
  );

  const course = courses.find((c) => c.id === courseId);
  const isEnrolled =
    course &&
    Array.isArray(course.studentIds) &&
    course.studentIds.includes(activeUser.id);

  const courseGroups = useMemo(
    () => getGroupsForCourse(groups, courseId),
    [groups, courseId]
  );

  const publishedCourseAssignments = useMemo(
    () => getPublishedAssignmentsForCourse(assignments, courseId),
    [assignments, courseId]
  );

  const myGroup = useMemo(
    () => getStudentGroupInCourse(groups, courseId, activeUser.id),
    [groups, courseId, activeUser.id]
  );

  const handleCloseEdit = useCallback(() => setIsEditOpen(false), []);
  const handleCloseDelete = useCallback(() => setIsDeleteOpen(false), []);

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

  const maxGroupMembers = getCourseMaxGroupMembers(course);
  const professor = userById.get(course.professorId);

  const myGroupMembers = myGroup
    ? (myGroup.memberIds || [])
        .map((id) => userById.get(id))
        .filter(Boolean)
    : [];

  const handleCreateGroup = (event) => {
    event.preventDefault();
    setActionError('');
    const errors = validateGroupForm({ name: groupName }, courseGroups);
    if (errors.name) {
      setFormError(errors.name);
      return;
    }

    const res = createGroup(course.id, groupName, {
      description: groupDescription,
      assignmentId: selectedAssignmentId || undefined,
    });
    if (!res.ok) {
      setFormError(res.error || 'Could not create group.');
      return;
    }
    setGroupName('');
    setGroupDescription('');
    setSelectedAssignmentId('');
    setFormError('');
  };

  const handleJoinGroup = (groupId) => {
    const res = joinGroup(groupId);
    if (!res.ok) {
      setActionError(res.error || 'Could not join group.');
      return;
    }
    setActionError('');
  };

  const handleDeleteRequest = () => {
    if (!myGroup) return;
    const hasSubmitted =
      groupSubmissions.some((s) => s.groupId === myGroup.id) ||
      groupAcks.some((a) => a.groupId === myGroup.id);
    if (hasSubmitted) {
      setActionError(
        'Cannot delete this group because it already has a submitted assignment.'
      );
      return;
    }
    const hasActiveTasks = groupTasks.some(
      (t) => t.groupId === myGroup.id && t.status !== 'pending'
    );
    if (hasActiveTasks) {
      setActionError(
        'Cannot delete this group because members have tasks in progress or completed.'
      );
      return;
    }
    setActionError('');
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!myGroup) return;
    const res = deleteGroup(myGroup.id);
    setIsDeleteOpen(false);
    if (!res.ok) {
      setActionError(res.error || 'Could not delete group.');
    }
  };

  const renderGroupCard = (group, isMine) => {
    const leader = userById.get(group.leaderId);
    const members = group.memberIds
      .map((id) => userById.get(id))
      .filter(Boolean);
    const isFull = members.length >= maxGroupMembers;
    const seatsRemaining = Math.max(0, maxGroupMembers - members.length);
    const isLeaderOfGroup = isMine && group.leaderId === activeUser.id;
    const workingAssignment = group.assignmentId
      ? publishedCourseAssignments.find((a) => a.id === group.assignmentId)
      : null;

    return (
      <article
        key={group.id}
        className={`rounded-2xl border p-5 shadow-xs ${
          isMine
            ? 'border-indigo-300 bg-indigo-50/40 ring-1 ring-indigo-200 dark:border-indigo-700 dark:bg-indigo-950/30 dark:ring-indigo-800'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {group.name}
              </h3>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {group.id}
              </span>
              {isMine && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>Your Group</span>
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <Crown
                className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <span>
                Leader:{' '}
                <strong className="text-slate-800 dark:text-slate-200">
                  {leader?.name || 'Unknown'}
                </strong>
                {group.leaderId === activeUser.id ? ' (You)' : ''}
              </span>
            </p>
            {group.description && (
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {group.description}
              </p>
            )}
            {workingAssignment && (
              <p className="mt-1.5 text-xs text-indigo-700 dark:text-indigo-300">
                Working on:{' '}
                <strong className="font-semibold">
                  {workingAssignment.title}
                </strong>
              </p>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Members: {members.length}/{maxGroupMembers}
              </span>
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                isFull
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              }`}
            >
              {isFull
                ? 'Status: Full'
                : `Status: ${seatsRemaining} seat${seatsRemaining === 1 ? '' : 's'} available`}
            </span>
          </div>
        </div>

        {/* Privacy-preserving Member Roster: Names & roles only — no private emails */}
        <div className="mt-4 space-y-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Members
          </p>
          <ul className="space-y-1.5">
            {members.map((member) => {
              const isLeader = member.id === group.leaderId;
              return (
                <li
                  key={member.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900/80"
                >
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {member.name}
                    {member.id === activeUser.id ? ' (You)' : ''}
                  </span>
                  {isLeader && <StatusBadge status="leader" />}
                </li>
              );
            })}
          </ul>
        </div>

        {isLeaderOfGroup && (
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-indigo-200/70 pt-3 dark:border-indigo-800/60">
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Group</span>
            </button>
            <button
              type="button"
              onClick={handleDeleteRequest}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete Group</span>
            </button>
          </div>
        )}

        {!myGroup && (
          <div className="mt-4 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleJoinGroup(group.id)}
              aria-label={
                isFull ? `Join Group (${group.name} - Full)` : `Join ${group.name}`
              }
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                isFull
                  ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Join Group</span>
            </button>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/student/courses/${course.id}/assignments`}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {course.code} Assignments</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            {course.code} — {course.name}
          </span>
          <span className="rounded-md bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
            Max Group Limit: {maxGroupMembers} members
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Course Groups
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Groups are scoped strictly to {course.code}. Each group allows up to{' '}
          {maxGroupMembers} member{maxGroupMembers === 1 ? '' : 's'}, and you can
          belong to one group per course.
        </p>
      </section>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {myGroup ? (
        <section aria-label="Your active group" className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Your Active Group
            </h2>
            {renderGroupCard(myGroup, true)}
          </div>

          <GroupWorkspacePanel
            activeUser={activeUser}
            group={myGroup}
            course={course}
            professor={professor}
            members={myGroupMembers}
            courseAssignments={publishedCourseAssignments}
            groupTasks={groupTasks}
            groupNotifications={groupNotifications}
            groupSubmissions={groupSubmissions}
            groupAcks={groupAcks}
            userById={userById}
            onMarkNotificationRead={markGroupNotificationRead}
            onMarkAllNotificationsRead={markAllGroupNotificationsRead}
            onCreateTask={createGroupTask}
            onUpdateTaskDetails={updateGroupTaskDetails}
            onDeleteTask={deleteGroupTask}
            onUpdateTaskProgress={updateGroupTaskProgress}
          />
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Create a New Group
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Creating a group automatically makes you the Group Leader for{' '}
            {course.code} (up to {maxGroupMembers} total members).
          </p>

          <form
            onSubmit={handleCreateGroup}
            className="mt-4 space-y-3"
            noValidate
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="new-group-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Group Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="new-group-name"
                  type="text"
                  value={groupName}
                  onChange={(e) => {
                    setGroupName(e.target.value);
                    setFormError('');
                  }}
                  aria-invalid={Boolean(formError)}
                  aria-describedby={formError ? 'new-group-error' : undefined}
                  placeholder="Enter a group name (e.g., Frontend Innovators)"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                {formError && (
                  <p
                    id="new-group-error"
                    className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {formError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="new-group-assignment"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Target Course Assignment (Optional)
                </label>
                <select
                  id="new-group-assignment"
                  value={selectedAssignmentId}
                  onChange={(e) => setSelectedAssignmentId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Default course group assignment</option>
                  {publishedCourseAssignments.map((assignment) => (
                    <option key={assignment.id} value={assignment.id}>
                      {assignment.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="new-group-description"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Group Description (Optional)
                </label>
                <input
                  id="new-group-description"
                  type="text"
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  placeholder="Briefly describe your team goals or focus..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create Group</span>
              </button>
            </div>
          </form>
        </section>
      )}

      <section aria-label="Course groups directory" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {myGroup ? 'Other Groups in This Course' : 'Join an Existing Group'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {courseGroups.length} group{courseGroups.length === 1 ? '' : 's'}
          </span>
        </div>

        {courseGroups.filter((g) => g.id !== myGroup?.id).length === 0 ? (
          <EmptyState
            icon={UsersRound}
            title={
              myGroup
                ? 'No other groups in this course'
                : 'No groups created in this course yet'
            }
            description={
              myGroup
                ? 'Your group is currently the only group in this course.'
                : 'Be the first to create a group above and invite classmates to join.'
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {courseGroups
              .filter((g) => g.id !== myGroup?.id)
              .map((group) => renderGroupCard(group, false))}
          </div>
        )}
      </section>

      <EditGroupModal
        isOpen={isEditOpen}
        onClose={handleCloseEdit}
        group={myGroup}
        courseGroups={courseGroups}
        courseAssignments={publishedCourseAssignments}
        onSaveGroup={updateGroup}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Group"
        message={
          myGroup
            ? `Are you sure you want to delete "${myGroup.name}"? All members will leave this group and pending group tasks will be removed. Course assignments remain untouched.`
            : ''
        }
        confirmLabel="Delete Group"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
