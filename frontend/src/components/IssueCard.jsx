const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved'];

const PRIORITY_CLASS_MAP = {
  Low: 'priority-low',
  Medium: 'priority-medium',
  High: 'priority-high',
};

const STATUS_CLASS_MAP = {
  Open: 'status-open',
  'In Progress': 'status-in-progress',
  Resolved: 'status-resolved',
};

/**
 * Formats an ISO timestamp into a short, readable date string.
 */
const formatDate = (dateValue) => {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Displays a single issue card with its priority badge, description,
 * quick status dropdown, and Edit / Delete action buttons.
 */
function IssueCard({
  issue,
  onStatusChange,
  onEdit,
  onRequestDelete,
  isUpdating,
  isEditing,
}) {
  const priorityClass = PRIORITY_CLASS_MAP[issue.priority] || 'priority-medium';
  const statusClass = STATUS_CLASS_MAP[issue.status] || 'status-open';
  const selectId = `status-select-${issue._id}`;

  return (
    <article className={`issue-card ${isEditing ? 'issue-card-editing' : ''}`}>
      <header className="issue-card-header">
        <h3 className="issue-title">{issue.title}</h3>
        <span className={`badge ${priorityClass}`}>{issue.priority} Priority</span>
      </header>

      <p className="issue-description">{issue.description}</p>

      <div className="issue-meta">
        <span className={`badge ${statusClass}`}>{issue.status}</span>
        {issue.createdAt && (
          <time className="issue-date" dateTime={issue.createdAt}>
            Created {formatDate(issue.createdAt)}
          </time>
        )}
      </div>

      <footer className="issue-card-footer">
        <div className="quick-status">
          <label htmlFor={selectId} className="quick-status-label">
            Status
          </label>
          <select
            id={selectId}
            className="quick-status-select"
            value={issue.status}
            onChange={(event) => onStatusChange(issue._id, event.target.value)}
            disabled={isUpdating}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(issue)}
            disabled={isUpdating}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onRequestDelete(issue)}
            disabled={isUpdating}
          >
            Delete
          </button>
        </div>
      </footer>
    </article>
  );
}

export default IssueCard;
