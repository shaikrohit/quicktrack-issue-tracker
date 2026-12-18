/**
 * Root React component for QuickTrack.
 * Manages issue list state, summary counts, status tabs, title search, and CRUD actions.
 */
import { useEffect, useRef, useState } from 'react';
import {
  getIssues,
  createIssue,
  updateIssue,
  deleteIssue,
  extractErrorMessage,
} from './services/api.js';
import IssueForm from './components/IssueForm.jsx';
import IssueCard from './components/IssueCard.jsx';

const FILTER_TABS = ['All', 'Open', 'In Progress', 'Resolved'];

function App() {
  const [issues, setIssues] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingIssue, setEditingIssue] = useState(null);
  const [issueToDelete, setIssueToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const deleteDialogRef = useRef(null);

  // Fetch all issues from the Express API when the app first loads
  const loadIssues = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await getIssues();
      setIssues(data);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          'Unable to load issues. Make sure the backend server and MongoDB are running.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadIssues();
  }, []);

  // Open or close the native <dialog> confirmation prompt when issueToDelete changes
  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;

    if (issueToDelete && !dialog.open) {
      dialog.showModal();
    } else if (!issueToDelete && dialog.open) {
      dialog.close();
    }
  }, [issueToDelete]);

  // Create a new issue or save edits to an existing issue
  const handleSaveIssue = async (formData) => {
    setIsSubmitting(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      if (editingIssue) {
        const updated = await updateIssue(editingIssue._id, formData);
        setIssues((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setEditingIssue(null);
        setStatusMessage(`Updated "${updated.title}".`);
      } else {
        const created = await createIssue(formData);
        setIssues((prev) => [created, ...prev]);
        setStatusMessage(`Created "${created.title}".`);
      }
      return true;
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, 'Failed to save the issue. Please try again.')
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quickly update an issue's status directly from its card dropdown
  const handleQuickStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const updated = await updateIssue(id, { status: newStatus });
      setIssues((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );

      // Keep the edit form synced if the same issue is currently being edited
      if (editingIssue && editingIssue._id === updated._id) {
        setEditingIssue(updated);
      }

      setStatusMessage(`Marked "${updated.title}" as ${updated.status}.`);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(error, 'Could not update the issue status.')
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Confirm and delete the selected issue
  const handleConfirmDelete = async () => {
    if (!issueToDelete) return;

    const target = issueToDelete;
    setUpdatingId(target._id);
    setErrorMessage('');
    setStatusMessage('');

    try {
      await deleteIssue(target._id);
      setIssues((prev) => prev.filter((item) => item._id !== target._id));

      if (editingIssue && editingIssue._id === target._id) {
        setEditingIssue(null);
      }

      setIssueToDelete(null);
      setStatusMessage(`Deleted "${target.title}".`);
    } catch (error) {
      setIssueToDelete(null);
      setErrorMessage(
        extractErrorMessage(error, 'Could not delete the issue. Please try again.')
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Summary counts derived from the complete issues list
  const totalCount = issues.length;
  const openCount = issues.filter((issue) => issue.status === 'Open').length;
  const inProgressCount = issues.filter(
    (issue) => issue.status === 'In Progress'
  ).length;
  const resolvedCount = issues.filter(
    (issue) => issue.status === 'Resolved'
  ).length;

  const countByTab = {
    All: totalCount,
    Open: openCount,
    'In Progress': inProgressCount,
    Resolved: resolvedCount,
  };

  // Filter issues by both active status tab and title search query
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredIssues = issues.filter((issue) => {
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
    const matchesTitle =
      !normalizedSearch || issue.title.toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesTitle;
  });

  const hasActiveFilters = statusFilter !== 'All' || normalizedSearch.length > 0;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1 className="app-title">QuickTrack</h1>
            <p className="app-subtitle">
              Simple Issue &amp; Task Tracker for managing team work cleanly
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadIssues}
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </header>

      <main className="main-container">
        {/* Summary Count Cards */}
        <section className="summary-grid" aria-label="Issue summary counts">
          <div className="summary-card summary-total">
            <span className="summary-label">Total Issues</span>
            <strong className="summary-value">{totalCount}</strong>
          </div>
          <div className="summary-card summary-open">
            <span className="summary-label">Open</span>
            <strong className="summary-value">{openCount}</strong>
          </div>
          <div className="summary-card summary-progress">
            <span className="summary-label">In Progress</span>
            <strong className="summary-value">{inProgressCount}</strong>
          </div>
          <div className="summary-card summary-resolved">
            <span className="summary-label">Resolved</span>
            <strong className="summary-value">{resolvedCount}</strong>
          </div>
        </section>

        {/* Feedback Banners */}
        {errorMessage && (
          <div className="banner banner-error" role="alert">
            <span>{errorMessage}</span>
            <button
              type="button"
              className="banner-close"
              onClick={() => setErrorMessage('')}
              aria-label="Dismiss error message"
            >
              ×
            </button>
          </div>
        )}

        {statusMessage && (
          <div className="banner banner-success" role="status">
            <span>{statusMessage}</span>
            <button
              type="button"
              className="banner-close"
              onClick={() => setStatusMessage('')}
              aria-label="Dismiss status message"
            >
              ×
            </button>
          </div>
        )}

        {/* Main Workspace: Form Sidebar + Issues Grid */}
        <div className="workspace-grid">
          <aside className="workspace-sidebar">
            <IssueForm
              editingIssue={editingIssue}
              onSave={handleSaveIssue}
              onCancelEdit={() => setEditingIssue(null)}
              isSubmitting={isSubmitting}
            />
          </aside>

          <section className="panel issues-panel" aria-labelledby="issues-heading">
            <div className="issues-toolbar">
              <h2 id="issues-heading" className="panel-title">
                Issues ({filteredIssues.length})
              </h2>

              <search className="filter-controls" aria-label="Filter and search issues">
                <div className="search-box">
                  <label htmlFor="issue-search" className="visually-hidden">
                    Search issues by title
                  </label>
                  <input
                    id="issue-search"
                    type="search"
                    className="search-input"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search by title..."
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                  />
                </div>

                <div className="filter-tabs" role="group" aria-label="Filter issues by status">
                  {FILTER_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`filter-tab ${statusFilter === tab ? 'filter-tab-active' : ''}`}
                      aria-pressed={statusFilter === tab}
                      onClick={() => setStatusFilter(tab)}
                    >
                      {tab} ({countByTab[tab]})
                    </button>
                  ))}
                </div>
              </search>
            </div>

            {isLoading ? (
              <div className="state-box" role="status">
                Loading issues...
              </div>
            ) : filteredIssues.length === 0 ? (
              <div className="state-box">
                <p className="state-message">
                  {issues.length === 0
                    ? 'No issues yet. Use the form to create your first issue.'
                    : 'No issues match your current status filter or title search.'}
                </p>
                {hasActiveFilters && issues.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setStatusFilter('All');
                      setSearchQuery('');
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="issues-grid">
                {filteredIssues.map((issue) => (
                  <IssueCard
                    key={issue._id}
                    issue={issue}
                    onStatusChange={handleQuickStatusChange}
                    onEdit={(selected) => setEditingIssue(selected)}
                    onRequestDelete={(selected) => setIssueToDelete(selected)}
                    isUpdating={updatingId === issue._id}
                    isEditing={editingIssue?._id === issue._id}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Native Modal Dialog for Delete Confirmation */}
      <dialog
        ref={deleteDialogRef}
        className="confirm-dialog"
        aria-labelledby="delete-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIssueToDelete(null);
        }}
      >
        <h1 id="delete-dialog-title" className="dialog-title">
          Delete Issue?
        </h1>
        <p className="dialog-message">
          Are you sure you want to delete{' '}
          <strong>{issueToDelete?.title}</strong>? This action cannot be undone.
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn btn-secondary"
            autoFocus
            onClick={() => setIssueToDelete(null)}
            disabled={Boolean(updatingId)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirmDelete}
            disabled={Boolean(updatingId)}
          >
            {updatingId ? 'Deleting...' : 'Delete Issue'}
          </button>
        </div>
      </dialog>
    </div>
  );
}

export default App;
