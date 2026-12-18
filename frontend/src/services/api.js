/**
 * Axios API service for QuickTrack.
 * Centralizes backend HTTP calls (GET, POST, PUT, DELETE) and error message extraction.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Extracts a clean, user-friendly error message from an Axios error object.
 */
export const extractErrorMessage = (error, fallbackMessage = 'Something went wrong.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (error?.request && !error?.response) {
    return 'Cannot reach the server. Please verify the backend is running on port 5000.';
  }
  return error?.message || fallbackMessage;
};

/**
 * Fetches all issues from the backend (or filters by status if provided).
 */
export const getIssues = async (status) => {
  try {
    const params = status && status !== 'All' ? { status } : undefined;
    const response = await api.get('/issues', { params });
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Unable to load issues.'));
  }
};

/**
 * Sends a POST request to create a new issue.
 */
export const createIssue = async (issueData) => {
  try {
    const response = await api.post('/issues', issueData);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to create the issue.'));
  }
};

/**
 * Sends a PUT request to update an existing issue (full edit or status-only change).
 */
export const updateIssue = async (id, updates) => {
  try {
    const response = await api.put(`/issues/${id}`, updates);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to update the issue.'));
  }
};

/**
 * Sends a DELETE request to remove an issue by its ID.
 */
export const deleteIssue = async (id) => {
  try {
    const response = await api.delete(`/issues/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to delete the issue.'));
  }
};

export default api;
