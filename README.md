# 🤖 AI-Powered Support Assistant

A full-stack chat application that allows users to interact with an AI assistant powered by LLMs (OpenAI, Gemini, or Claude). The assistant answers questions based on provided product documentation and maintains conversation history in SQLite.

---

## 🌟 Features

✅ **AI-Powered Chat Interface** - React UI with real-time messaging  
✅ **Multiple LLM Providers** - Support for OpenAI, Google Gemini, and Claude  
✅ **Document-Based Answering** - Assistant only answers from provided FAQs  
✅ **Session Management** - Unique sessionId per conversation stored in localStorage  
✅ **Conversation History** - All messages stored in SQLite database  
✅ **Context-Aware Responses** - Uses last 5 message pairs for context  
✅ **Rate Limiting** - Per-IP rate limiting to prevent abuse  
✅ **Error Handling** - Comprehensive error handling with user-friendly messages  
✅ **Responsive Design** - Works on desktop and mobile devices  

---

## 🏗️ Tech Stack

- **Frontend**: React 19 + Vite
- **Backend**: Node.js + Express
- **Database**: SQLite 3
- **LLM Integration**: OpenAI / Google Gemini / Anthropic Claude
- **Additional**: CORS, Rate Limiting, UUID for session IDs

---

## 📁 Project Structure

```
.
├── backend/
│   ├── config/
│   │   └── db.js                 # SQLite configuration & schema
│   ├── controllers/
│   │   └── chatController.js     # Chat API endpoints
│   ├── middleware/
│   │   ├── errorHandler.js       # Error handling middleware
│   │   ├── rateLimiter.js        # Rate limiting
│   │   └── validate.js           # Request validation
│   ├── utils/
│   │   └── llm.js                # LLM provider integration
│   ├── docs.json                 # Product documentation FAQs
│   ├── server.js                 # Express server setup
│   ├── package.json
│   ├── .env.example
│   └── database.sqlite           # SQLite database (auto-created)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx    # Message display component
│   │   │   └── ChatInput.jsx     # Input form component
│   │   ├── App.jsx               # Main app component
│   │   ├── App.css               # Styling
│   │   ├── index.css             # Global styles
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── index.html
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- API key for at least one LLM provider:
  - OpenAI: https://platform.openai.com/api-keys
  - Google Gemini: https://ai.google.dev/
  - Anthropic Claude: https://console.anthropic.com/

### Setup Instructions

#### 1. Clone & Install Backend

```bash
cd backend
npm install
```

#### 2. Configure Backend Environment

```bash
cp .env.example .env
```

Edit `.env` file and add your LLM API key:

```env
# Choose one provider
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...your-key...

# Or for Gemini
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key...

# Or for Claude
LLM_PROVIDER=claude
CLAUDE_API_KEY=your-claude-key...

PORT=5000
```

#### 3. Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

**Backend runs on**: `http://localhost:5000`

---

#### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

#### 5. Configure Frontend Environment (Optional)

```bash
cp .env.example .env.local
```

By default, the frontend expects the backend at `http://localhost:5000`. Update if different:

```env
VITE_API_URL=http://localhost:5000
```

#### 6. Start Frontend Development Server

```bash
npm run dev
```

**Frontend runs on**: `http://localhost:5173`

---

## 📖 API Documentation

### Base URL: `http://localhost:5000`

### 1. Send Chat Message

**Endpoint**: `POST /api/chat`

**Headers**:
```json
{
  "Content-Type": "application/json"
}
```

**Request Body**:
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "How can I reset my password?"
}
```

**Response** (200 OK):
```json
{
  "reply": "Users can reset password from Settings > Security > Reset Password...",
  "tokensUsed": 150
}
```

**Error Response** (400/500):
```json
{
  "error": "sessionId is required and cannot be empty."
}
```

---

### 2. Get Conversation History

**Endpoint**: `GET /api/conversations/:sessionId`

**Example**: `GET /api/conversations/550e8400-e29b-41d4-a716-446655440000`

**Response** (200 OK):
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "messages": [
    {
      "role": "user",
      "content": "How can I reset my password?",
      "created_at": "2026-02-25T10:30:00.000Z"
    },
    {
      "role": "assistant",
      "content": "Users can reset password from Settings > Security...",
      "created_at": "2026-02-25T10:30:02.000Z"
    }
  ]
}
```

**Error Response** (404):
```json
{
  "error": "Session not found"
}
```

---

### 3. List All Sessions

**Endpoint**: `GET /api/sessions`

**Response** (200 OK):
```json
{
  "sessions": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "created_at": "2026-02-25T10:20:00.000Z",
      "updated_at": "2026-02-25T10:35:15.000Z",
      "messageCount": 8
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "created_at": "2026-02-25T09:15:00.000Z",
      "updated_at": "2026-02-25T09:45:20.000Z",
      "messageCount": 5
    }
  ]
}
```

---

## 🗄️ Database Schema

### tables

#### `sessions` Table
```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose**: Stores unique conversation sessions

---

#### `messages` Table
```sql
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);
```

**Purpose**: Stores all messages (user and assistant) for each session

**Fields**:
- `id`: Auto-incrementing primary key
- `session_id`: References the session
- `role`: Either "user" or "assistant"
- `content`: The actual message text
- `created_at`: Timestamp when message was created

---

## 📝 Documentation System (docs.json)

The `backend/docs.json` file contains product FAQs that the assistant uses to answer questions. Example format:

```json
[
  {
    "title": "Reset Password",
    "content": "Users can reset password from Settings > Security. Enter your current password and then your new password twice to confirm."
  },
  {
    "title": "Refund Policy",
    "content": "Refunds are allowed within 7 days of purchase. To request a refund, go to Account > Orders > Select Order > Request Refund."
  }
]
```

### Adding New Documentation

Edit `backend/docs.json` and add new FAQ entries:

```json
[
  // ... existing docs ...
  {
    "title": "Your Question Topic",
    "content": "Your detailed answer here with step-by-step instructions"
  }
]
```

The assistant will automatically use this new documentation for answering questions.

---

## 🤖 LLM Provider Configuration

### Using OpenAI (Default)

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-3.5-turbo  # or gpt-4
PORT=5000
```

### Using Google Gemini

```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=AIza...
PORT=5000
```

### Using Anthropic Claude

```env
LLM_PROVIDER=claude
CLAUDE_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-3-haiku-20240307
PORT=5000
```

---

## 💡 Key Design Decisions

### 1. Document-Based Responses
The assistant **only answers from `docs.json`**. If a question isn't in the documentation, it responds:
> "Sorry, I don't have information about that."

This prevents hallucinations and ensures accurate, consistent information.

### 2. Context Window Management
The system sends the **last 5 message pairs** (10 messages) to the LLM for context. This balances:
- ✅ Maintaining conversation coherence
- ✅ Staying within token limits
- ✅ Keeping API costs reasonable

### 3. Session Management
- Each session gets a **unique UUID**
- Stored in browser's **localStorage** for persistence
- Users can click **"New Chat"** to start fresh conversation
- All history retained in SQLite for analytics/review

### 4. Rate Limiting
- **Global**: 60 requests/minute per IP
- **Chat-specific**: 20 requests/minute per IP
- Prevents abuse and API rate limit violations

### 5. Error Resilience
- Validates all inputs (sessionId, message required)
- Graceful LLM API failure handling
- Database transaction safety with better-sqlite3
- User-friendly error messages

---

## 🚦 Rate Limits

| Limit | Value |
|-------|-------|
| Global Rate Limit | 60 requests/minute per IP |
| Chat Endpoint Limit | 20 requests/minute per IP |
| Max Message Length | 5000 characters (configurable) |
| Context Window | Last 5 message pairs (10 messages) |

---

## 🐛 Troubleshooting

### Backend won't start
```
Error: Cannot find module 'better-sqlite3'
```
**Solution**: Run `npm install` in the backend directory

### Frontend can't connect to backend
```
Error: Failed to fetch http://localhost:5000/api/chat
```
**Causes & Solutions**:
1. Backend not running → Run `npm run dev` in backend folder
2. Wrong API URL → Check `VITE_API_URL` in frontend `.env`
3. CORS issue → Verify `CORS_ORIGIN` matches frontend URL

### LLM API errors
```
Error: OPENAI_API_KEY not configured
```
**Solution**: Set your API key in backend `.env` and restart server

### Rate limit exceeded
```
Error: Too many requests
```
**Solution**: Wait a minute or reduce request frequency

### Assistant responses are outside documentation
```
"Hmm, I should know this but I don't find it in my docs..."
```
**Solution**: Add the topic to `backend/docs.json` and restart backend

---

## 📊 Usage Examples

### cURL Examples

#### Send a Message
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "message": "How can I reset my password?"
  }'
```

#### Get Conversation
```bash
curl http://localhost:5000/api/conversations/550e8400-e29b-41d4-a716-446655440000
```

#### List Sessions
```bash
curl http://localhost:5000/api/sessions
```

---

## 🔒 Security Considerations

- **API Key Management**: Store all API keys in `.env` file, never commit to version control
- **Input Validation**: All inputs are validated before processing
- **Rate Limiting**: Prevents brute force and API abuse
- **SQLite Permissions**: Database file should have restricted read/write permissions
- **CORS**: Restricts requests to authorized frontend origins
- **No Personal Data**: Ensure docs.json doesn't contain sensitive information

---

## 🎯 Future Enhancements

- [ ] User authentication and multi-user support
- [ ] Vector embeddings for semantic search in docs
- [ ] Conversation analytics dashboard  
- [ ] Admin panel to manage documentation
- [ ] Streaming responses for better UX
- [ ] Multiple language support
- [ ] Unit tests and integration tests
- [ ] Docker containerization
- [ ] Deployment guides (Render, Railway, Vercel)

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🤝 Support

For issues or questions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review the [API Documentation](#-api-documentation)
3. Check if the issue matches existing documentation

---

## 📞 Contact

Questions about building or extending this project? Create an issue or reach out!

---

**Last Updated**: February 25, 2026  
**Version**: 1.0.0
