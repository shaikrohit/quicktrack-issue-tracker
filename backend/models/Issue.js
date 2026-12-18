import mongoose from 'mongoose';

/**
 * Allowed priority and status options exported so controllers can reuse them
 * for request validation without duplicating strings.
 */
export const ISSUE_PRIORITIES = ['Low', 'Medium', 'High'];
export const ISSUE_STATUSES = ['Open', 'In Progress', 'Resolved'];

/**
 * Mongoose schema representing a single issue or task in QuickTrack.
 * Enabling `timestamps: true` automatically adds `createdAt` and `updatedAt` fields.
 */
const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    priority: {
      type: String,
      enum: {
        values: ISSUE_PRIORITIES,
        message: 'Priority must be Low, Medium, or High',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: ISSUE_STATUSES,
        message: 'Status must be Open, In Progress, or Resolved',
      },
      default: 'Open',
    },
  },
  {
    timestamps: true,
  }
);

const Issue = mongoose.model('Issue', issueSchema);

export default Issue;
