import Modal from '../common/Modal';
import SubmissionDetailContent from './SubmissionDetailContent';

export default function SubmissionDetailModal({
  isOpen,
  onClose,
  submission,
  course,
  assignment,
  title = 'Submission Details',
}) {
  if (!submission) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={
        assignment
          ? `${assignment.title}${course ? ` · ${course.code} (${course.id})` : ''}`
          : undefined
      }
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <SubmissionDetailContent
          submission={submission}
          course={course}
          assignment={assignment}
          showCopyButton
        />

        <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
