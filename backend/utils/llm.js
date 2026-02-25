const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

function loadDocs() {
  const docsPath = path.join(__dirname, '../docs.json');
  return JSON.parse(fs.readFileSync(docsPath, 'utf8'));
}

function buildSystemPrompt() {
  const docs = loadDocs();
  const docsContext = docs
    .map((doc) => `Title: ${doc.title}\nContent: ${doc.content}`)
    .join('\n\n---\n\n');

  return `You are a helpful support assistant. ONLY answer from the documentation below.
If the answer is not in the docs, respond EXACTLY: "Sorry, I don't have information about that."

DOCUMENTATION:
${docsContext}`;
}

async function callLLM(messages, provider = 'gemini') {
  if (provider === 'gemini') return await callGemini(messages);
  throw new Error(`Unsupported provider: ${provider}`);
}

async function callGemini(messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

  const genAI = new GoogleGenerativeAI(apiKey);

  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash-lite',
    systemInstruction: buildSystemPrompt(),
  });

  // Build chat history (everything except the last message)
  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  // Last message is the current user input
  const lastMessage = messages[messages.length - 1].content;

  const chat = model.startChat({ history });
  const result = await chat.sendMessage(lastMessage);
  const reply = result.response.text();

  return {
    reply,
    tokensUsed: result.response.usageMetadata?.totalTokenCount || 0,
  };
}

module.exports = { callLLM };