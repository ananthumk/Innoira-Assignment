require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getDb } = require('./config/db');
const { globalLimiter, chatLimiter } = require('./middleware/rateLimiter');
const { errorHandler } = require('./middleware/errorHandler');
const { validate } = require('./middleware/validate');
const { sendMessage, getConversations, getSessions } = require('./controllers/chatController');

const app = express();

// Middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(globalLimiter);

// Init DB
getDb();

// Routes
app.post('/api/chat', chatLimiter, validate(['sessionId', 'message']), sendMessage);
app.get('/api/conversations/:sessionId', getConversations);
app.get('/api/sessions', getSessions);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

// Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`LLM Provider: ${(process.env.LLM_PROVIDER || 'gemini').toUpperCase()}`);
});