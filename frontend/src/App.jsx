import { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import './App.css';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // Initialize or retrieve session
  useEffect(() => {
    let id = localStorage.getItem('sessionId');

    if (!id) {
      id = uuidv4();
      localStorage.setItem('sessionId', id);
    }

    setSessionId(id);
    loadConversation(id);
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversation = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/api/conversations/${id}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Failed to load conversation:', err);
    }
  };

  const handleSendMessage = async (messageText) => {
    if (!messageText.trim()) return;

    setError(null);

    // Optimistic UI update
    const userMessage = {
      role: 'user',
      content: messageText,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          message: messageText,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to get response');
      }

      const data = await response.json();
      const assistantMessage = {
        role: 'assistant',
        content: data.reply,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(err.message);
      // Remove optimistic message on error
      setMessages((prev) => prev.slice(0, -1));
      console.error('Error sending message:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    const newId = uuidv4();
    localStorage.setItem('sessionId', newId);
    setSessionId(newId);
    setMessages([]);
    setError(null);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="app">
      <div className="container">
        {/* Header */}
        <div className="header">
          <div className="header-content">
            <h1>💬 AI Support Assistant</h1>
            <button onClick={handleNewChat} className="new-chat-btn">
              + New Chat
            </button>
          </div>
          {sessionId && (
            <p className="session-info">Session: {sessionId.slice(0, 8)}...</p>
          )}
        </div>

        {/* Chat Area */}
        <div className="chat-container">
          <ChatWindow
            messages={messages}
            loading={loading}
            error={error}
            formatTime={formatTime}
          />
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <ChatInput
          onSendMessage={handleSendMessage}
          disabled={loading || !sessionId}
        />
      </div>
    </div>
  );
}

export default App;

