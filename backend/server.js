import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import issueRoutes from './routes/issueRoutes.js';

// Load environment variables from .env into process.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing so the Vite frontend can call this API
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Basic health check endpoint to confirm the API server is reachable
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'QuickTrack API is running' });
});

// Mount issue CRUD routes
app.use('/api/issues', issueRoutes);

// Handle unknown routes with a 404 JSON response
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

/**
 * Centralized error-handling middleware.
 * Catches errors forwarded via next(error) and sends clean JSON responses.
 */
app.use((err, req, res, next) => {
  console.error('Server error:', err);

  // Handle malformed JSON payloads sent by the client
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON format in request body.' });
  }

  // Handle Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // Handle invalid MongoDB ObjectId cast errors
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format.' });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
  });
});

// Connect to MongoDB first, then start listening for HTTP requests
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`QuickTrack server running on http://localhost:${PORT}`);
  });
};

startServer();
