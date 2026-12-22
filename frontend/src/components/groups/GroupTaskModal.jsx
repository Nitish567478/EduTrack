import { useCallback, useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { validateGroupTaskForm } from '../../utils/validators';

export default function GroupTaskModal({
  isOpen,
  onClose,
  editingTask = null,
  members = [],
  onSaveTask,
}) {
  const isEditing = Boolean(editingTask);

  const [values, setValues] = useState({
    title: '',
    description: '',
    assignedTo: '',
    deadline: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setValues({
        title: editingTask.title || '',
        description: editingTask.description || '',
        assignedTo: editingTask.assignedTo || '',
        deadline: editingTask.deadline || '',
      });
    } else {
      setValues({
        title: '',
        description: '',
        assignedTo: members[0]?.id || '',
        deadline: '',
      });
    }
    setErrors({});
    setSubmitError('');
  }, [isOpen, editingTask, members]);

  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setSubmitError('');
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateGroupTaskForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const res = onSaveTask(values, editingTask);
    if (!res?.ok) {
      setSubmitError(res?.error || 'Could not save task.');
      return;
    }
    handleClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Project Task' : 'Assign Project Task'}
      description={
        isEditing
          ? 'Update task details, deadline, or assignee.'
          : 'Create a project task and assign it to a group member.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="task-title"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Task Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={values.title}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            aria-invalid={Boolean(errors.title)}
            placeholder="e.g., Build responsive chart widget"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.title && (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Task Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="task-description"
            rows={3}
            value={values.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            aria-invalid={Boolean(errors.description)}
            placeholder="Describe deliverables and acceptance criteria..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-assignee"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Assign To <span className="text-rose-600">*</span>
            </label>
            <select
              id="task-assignee"
              value={values.assignedTo}
              onChange={(e) => handleFieldChange('assignedTo', e.target.value)}
              aria-invalid={Boolean(errors.assignedTo)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="">Select member...</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
            {errors.assignedTo && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.assignedTo}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-deadline"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Task Deadline <span className="text-rose-600">*</span>
            </label>
            <input
              id="task-deadline"
              type="datetime-local"
              value={values.deadline}
              onChange={(e) => handleFieldChange('deadline', e.target.value)}
              aria-invalid={Boolean(errors.deadline)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.deadline && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.deadline}
              </p>
            )}
          </div>
        </div>

        {submitError && (
          <p
            role="alert"
            className="text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {isEditing ? 'Save Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
