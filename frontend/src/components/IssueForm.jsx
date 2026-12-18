import { useEffect, useRef, useState } from 'react';

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Open',
};

const INITIAL_ERRORS = {
  title: '',
  description: '',
};

/**
 * Validates a single required text field and returns an error message if invalid.
 */
const validateField = (name, value) => {
  if (name === 'title' && !value.trim()) {
    return 'Please enter an issue title.';
  }
  if (name === 'description' && !value.trim()) {
    return 'Please enter a description for this issue.';
  }
  return '';
};

/**
 * Controlled form component used for both creating a new issue
 * and editing an existing issue.
 */
function IssueForm({ editingIssue, onSave, onCancelEdit, isSubmitting }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [dirtyFields, setDirtyFields] = useState({ title: false, description: false });

  const titleInputRef = useRef(null);
  const descriptionInputRef = useRef(null);
  const prevEditingIdRef = useRef(null);

  // Sync form inputs whenever the user starts, updates, or cancels editing an issue
  useEffect(() => {
    if (editingIssue) {
      if (prevEditingIdRef.current !== editingIssue._id) {
        setFormData({
          title: editingIssue.title || '',
          description: editingIssue.description || '',
          priority: editingIssue.priority || 'Medium',
          status: editingIssue.status || 'Open',
        });
        setErrors(INITIAL_ERRORS);
        setDirtyFields({ title: false, description: false });
        titleInputRef.current?.focus();
      } else {
        // Keep status synced if the user updated it from the card while editing
        setFormData((prev) => ({
          ...prev,
          status: editingIssue.status || prev.status,
        }));
      }
      prevEditingIdRef.current = editingIssue._id;
    } else {
      prevEditingIdRef.current = null;
      setFormData(INITIAL_FORM);
      setErrors(INITIAL_ERRORS);
      setDirtyFields({ title: false, description: false });
    }
  }, [editingIssue]);

  // Allow canceling edit mode with the Escape key when no modal dialog is open
  useEffect(() => {
    if (!editingIssue) return undefined;

    const handleKeyDown = (event) => {
      if (
        event.key === 'Escape' &&
        !isSubmitting &&
        !document.querySelector('dialog[open]')
      ) {
        onCancelEdit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingIssue, isSubmitting, onCancelEdit]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'title' || name === 'description') {
      setDirtyFields((prev) => ({ ...prev, [name]: true }));

      // Clear any existing error as soon as the user enters valid text
      if (errors[name]) {
        const nextError = validateField(name, value);
        setErrors((prev) => ({ ...prev, [name]: nextError }));
      }
    }
  };

  // Validate a field after the user finishes editing and leaves the input
  const handleBlur = (event) => {
    const { name, value } = event.target;
    if ((name === 'title' || name === 'description') && dirtyFields[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const titleError = validateField('title', formData.title);
    const descriptionError = validateField('description', formData.description);

    if (titleError || descriptionError) {
      setErrors({ title: titleError, description: descriptionError });

      // Move keyboard focus to the first invalid field
      if (titleError) {
        titleInputRef.current?.focus();
      } else {
        descriptionInputRef.current?.focus();
      }
      return;
    }

    const saved = await onSave({
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
    });

    // Reset inputs only after creating a new issue succeeds
    if (saved && !editingIssue) {
      setFormData(INITIAL_FORM);
      setErrors(INITIAL_ERRORS);
      setDirtyFields({ title: false, description: false });
    }
  };

  return (
    <section className="panel form-panel" aria-labelledby="issue-form-heading">
      <h2 id="issue-form-heading" className="panel-title">
        {editingIssue ? 'Edit Issue' : 'Create New Issue'}
      </h2>

      <form
        className="issue-form"
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="issue-form-heading"
      >
        <div className="form-group">
          <label htmlFor="issue-title">
            Title <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="issue-title"
            name="title"
            type="text"
            required
            value={formData.title}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g., Fix navbar alignment on mobile"
            aria-invalid={errors.title ? 'true' : 'false'}
            aria-describedby={errors.title ? 'issue-title-error' : undefined}
          />
          {errors.title && (
            <p id="issue-title-error" className="field-error">
              {errors.title}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="issue-description">
            Description <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <textarea
            ref={descriptionInputRef}
            id="issue-description"
            name="description"
            rows={4}
            required
            value={formData.description}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Describe what needs to be fixed or completed..."
            aria-invalid={errors.description ? 'true' : 'false'}
            aria-describedby={errors.description ? 'issue-description-error' : undefined}
          />
          {errors.description && (
            <p id="issue-description-error" className="field-error">
              {errors.description}
            </p>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="issue-priority">Priority</label>
            <select
              id="issue-priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              {PRIORITIES.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="issue-status">Status</label>
            <select
              id="issue-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              {STATUSES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : editingIssue
                ? 'Update Issue'
                : 'Add Issue'}
          </button>

          {editingIssue && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default IssueForm;
