/**
 * Express router defining CRUD endpoints for issues under /api/issues.
 */
import express from 'express';
import {
  getIssues,
  createIssue,
  updateIssue,
  deleteIssue,
} from '../controllers/issueController.js';

const router = express.Router();

// RESTful routes for managing issues at /api/issues
router.get('/', getIssues);
router.post('/', createIssue);
router.put('/:id', updateIssue);
router.delete('/:id', deleteIssue);

export default router;
