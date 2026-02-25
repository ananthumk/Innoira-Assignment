import { useState } from 'react';

function ChatWindow({ messages, loading, error, formatTime }) {
  return (
    <div className="chat-window">
      {messages.length === 0 && !loading ? (
        <div className="empty-state">
          <h2>👋 Welcome to AI Support Assistant</h2>
          <p>Start a conversation by asking a question below.</p>
          <div className="sample-questions">
            <p>Try asking:</p>
            <ul>
              <li>How can I reset my password?</li>
              <li>What is your refund policy?</li>
              <li>How do I cancel my subscription?</li>
            </ul>
          </div>
        </div>
      ) : null}

      {messages.map((msg, idx) => (
        <div key={idx} className={`message message-${msg.role}`}>
          <div className="message-content">
            <div className="message-text">{msg.content}</div>
            <div className="message-time">{formatTime(msg.created_at)}</div>
          </div>
        </div>
      ))}

      {error && (
        <div className="message message-error">
          <div className="message-content">
            <div className="message-text">❌ Error: {error}</div>
          </div>
        </div>
      )}

      {loading && (
        <div className="message message-assistant">
          <div className="message-content">
            <div className="message-text loading-text">
              <span className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatWindow;
