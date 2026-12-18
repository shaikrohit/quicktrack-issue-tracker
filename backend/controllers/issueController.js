import mongoose from 'mongoose';
import Issue, { ISSUE_PRIORITIES, ISSUE_STATUSES } from '../models/Issue.js';

/**
 * Helper to validate whether a string is a non-empty text value.
 */
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

/**
 * Helper to validate an enum field against its allowed values.
 * Returns an error message string if invalid, or null if valid.
 */
const validateEnumField = (value, allowedValues, fieldName) => {
  if (!allowedValues.includes(value)) {
    return `${fieldName} must be one of: ${allowedValues.join(', ')}.`;
  }
  return null;
};

/**
 * GET /api/issues
 * Fetches all issues sorted from newest to oldest.
 * Supports an optional `?status=` query parameter for server-side filtering.
 */
export const getIssues = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status && req.query.status !== 'All') {
      const statusError = validateEnumField(req.query.status, ISSUE_STATUSES, 'Status');
      if (statusError) {
        return res.status(400).json({ message: statusError });
      }
      filter.status = req.query.status;
    }

    const issues = await Issue.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(issues);
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/issues
 * Validates required fields and creates a new issue in MongoDB.
 */
export const createIssue = async (req, res, next) => {
  try {
    const { title, description, priority, status } = req.body || {};

    if (!isNonEmptyString(title) || !isNonEmptyString(description)) {
      return res.status(400).json({
        message: 'Both title and description are required.',
      });
    }

    if (priority !== undefined) {
      const priorityError = validateEnumField(priority, ISSUE_PRIORITIES, 'Priority');
      if (priorityError) {
        return res.status(400).json({ message: priorityError });
      }
    }

    if (status !== undefined) {
      const statusError = validateEnumField(status, ISSUE_STATUSES, 'Status');
      if (statusError) {
        return res.status(400).json({ message: statusError });
      }
    }

    const issue = await Issue.create({
      title: title.trim(),
      description: description.trim(),
      priority: priority || 'Medium',
      status: status || 'Open',
    });

    return res.status(201).json(issue);
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/issues/:id
 * Updates an existing issue by ID (supports both full edits and quick status changes).
 */
export const updateIssue = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const { title, description, priority, status } = req.body || {};
    const updates = {};

    if (title !== undefined) {
      if (!isNonEmptyString(title)) {
        return res.status(400).json({ message: 'Title cannot be empty.' });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (!isNonEmptyString(description)) {
        return res.status(400).json({ message: 'Description cannot be empty.' });
      }
      updates.description = description.trim();
    }

    if (priority !== undefined) {
      const priorityError = validateEnumField(priority, ISSUE_PRIORITIES, 'Priority');
      if (priorityError) {
        return res.status(400).json({ message: priorityError });
      }
      updates.priority = priority;
    }

    if (status !== undefined) {
      const statusError = validateEnumField(status, ISSUE_STATUSES, 'Status');
      if (statusError) {
        return res.status(400).json({ message: statusError });
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Please provide at least one field to update.' });
    }

    const updatedIssue = await Issue.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedIssue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.status(200).json(updatedIssue);
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/issues/:id
 * Deletes an issue by ID after validating the MongoDB ObjectId format.
 */
export const deleteIssue = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const deletedIssue = await Issue.findByIdAndDelete(id);

    if (!deletedIssue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.status(200).json({
      message: 'Issue deleted successfully.',
      id: deletedIssue._id,
    });
  } catch (error) {
    return next(error);
  }
};
