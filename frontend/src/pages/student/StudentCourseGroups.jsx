import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Crown,
  Plus,
  UserPlus,
  Users,
  UsersRound,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../../components/assignments/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../context/AppContext';
import {
  getGroupsForCourse,
  getStudentGroupInCourse,
} from '../../utils/calculations';
import { getCourseMaxGroupMembers } from '../../utils/idGenerators';
import { validateGroupForm } from '../../utils/validators';

export default function StudentCourseGroups() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { activeUser, users, courses, groups, createGroup, joinGroup } =
    useApp();

  const [groupName, setGroupName] = useState('');
  const [formError, setFormError] = useState('');
  const [joinError, setJoinError] = useState('');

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

  const myGroup = useMemo(
    () => getStudentGroupInCourse(groups, courseId, activeUser.id),
    [groups, courseId, activeUser.id]
  );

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

  const handleCreateGroup = (event) => {
    event.preventDefault();
    setJoinError('');
    const errors = validateGroupForm({ name: groupName }, courseGroups);
    if (errors.name) {
      setFormError(errors.name);
      return;
    }

    const res = createGroup(course.id, groupName);
    if (!res.ok) {
      setFormError(res.error || 'Could not create group.');
      return;
    }
    setGroupName('');
    setFormError('');
  };

  const handleJoinGroup = (groupId) => {
    const res = joinGroup(groupId);
    if (!res.ok) {
      setJoinError(res.error || 'Could not join group.');
      return;
    }
    setJoinError('');
  };

  const renderGroupCard = (group, isMine) => {
    const leader = userById.get(group.leaderId);
    const members = group.memberIds
      .map((id) => userById.get(id))
      .filter(Boolean);
    const isFull = members.length >= maxGroupMembers;
    const seatsRemaining = Math.max(0, maxGroupMembers - members.length);

    return (
      <article
        key={group.id}
        className={`rounded-2xl border p-5 shadow-xs ${
          isMine
            ? 'border-indigo-300 bg-indigo-50/40 ring-1 ring-indigo-200 dark:border-indigo-700 dark:bg-indigo-950/30 dark:ring-indigo-800'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {group.name}
              </h3>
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
          </div>

          <div className="flex flex-col items-end gap-1">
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
                  <div className="min-w-0">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {member.name}
                      {member.id === activeUser.id ? ' (You)' : ''}
                    </span>
                    <span className="ml-2 text-slate-500 dark:text-slate-400">
                      {member.email}
                    </span>
                  </div>
                  {isLeader && <StatusBadge status="leader" />}
                </li>
              );
            })}
          </ul>
        </div>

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

      {joinError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{joinError}</span>
        </div>
      )}

      {myGroup ? (
        <section aria-label="Your active group" className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Your Active Group
          </h2>
          {renderGroupCard(myGroup, true)}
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
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"
            noValidate
          >
            <div className="flex-1">
              <label htmlFor="new-group-name" className="sr-only">
                Group Name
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
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Group</span>
            </button>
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
    </div>
  );
}
