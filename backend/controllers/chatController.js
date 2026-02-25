const { getDb } = require('../config/db');
const { callLLM } = require('../utils/llm');

const sendMessage = async (req, res, next) => {
  try {
    const { sessionId, message } = req.body;
    const db = getDb();
    const llmProvider = process.env.LLM_PROVIDER || 'gemini';

    // Create session if it doesn't exist
    const existingSession = db
      .prepare('SELECT id FROM sessions WHERE id = ?')
      .get(sessionId);

    if (!existingSession) {
      db.prepare('INSERT INTO sessions (id) VALUES (?)').run(sessionId);
    } else {
      db.prepare('UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(sessionId);
    }

    // Save user message
    db.prepare('INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)')
      .run(sessionId, 'user', message);

    // Get last 10 messages for context
    const contextMessages = db
      .prepare(
        `SELECT role, content FROM messages
         WHERE session_id = ?
         ORDER BY created_at DESC
         LIMIT 10`
      )
      .all(sessionId)
      .reverse()
      .map((row) => ({ role: row.role, content: row.content }));

    // Call LLM
    const llmResponse = await callLLM(contextMessages, llmProvider);

    // Save assistant reply
    db.prepare('INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)')
      .run(sessionId, 'assistant', llmResponse.reply);

    res.json({
      reply: llmResponse.reply,
      tokensUsed: llmResponse.tokensUsed,
    });
  } catch (error) {
    next(error);
  }
};

const getConversations = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const db = getDb();

    const session = db
      .prepare('SELECT id FROM sessions WHERE id = ?')
      .get(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const messages = db
      .prepare(
        `SELECT role, content, created_at FROM messages
         WHERE session_id = ?
         ORDER BY created_at ASC`
      )
      .all(sessionId);

    res.json({ sessionId, messages });
  } catch (error) {
    next(error);
  }
};

const getSessions = async (req, res, next) => {
  try {
    const db = getDb();

    const sessions = db
      .prepare(
        `SELECT
           id,
           created_at,
           updated_at,
           (SELECT COUNT(*) FROM messages WHERE session_id = sessions.id) as messageCount
         FROM sessions
         ORDER BY updated_at DESC`
      )
      .all();

    res.json({ sessions });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage, getConversations, getSessions };