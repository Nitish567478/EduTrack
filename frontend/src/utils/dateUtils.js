/**
 * Formats a deadline date-time string (e.g., "2026-12-26T23:59") in local locale.
 */
export function formatDateTime(dateTimeString) {
  if (!dateTimeString || typeof dateTimeString !== 'string') {
    return 'No deadline';
  }
  const date = new Date(dateTimeString);
  if (Number.isNaN(date.getTime())) {
    return dateTimeString;
  }
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formats an ISO timestamp into a readable local date & time string.
 */
export function formatTimestamp(isoString) {
  return formatDateTime(isoString);
}

/**
 * Checks whether a deadline date-time is strictly before the reference Date.
 */
export function isDeadlinePassed(deadlineString, referenceDate = new Date()) {
  if (!deadlineString || typeof deadlineString !== 'string') return false;
  const deadline = new Date(deadlineString);
  if (Number.isNaN(deadline.getTime())) return false;
  return deadline.getTime() < referenceDate.getTime();
}
