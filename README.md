# DevMind - AI Developer Platform

A production-grade, all-in-one AI workspace for developers. Everything you need in one place - no need to visit multiple websites.

## 🎯 Core Concept

DevMind is an integrated AI developer platform that provides:
- **AI Chat** with multi-model support
- **Prompt Lab** for side-by-side model comparison
- **Models Management** for custom/local LLMs
- **Dev Utilities** (JSON, API tester, Regex, Error analyzer, SQL explainer)
- **File Analyzer** for code analysis
- **Usage & Costs** tracking

All accessible via tabs - no page reloads, seamless experience.

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Node.js + Express
- **AI Integration**: Multi-provider adapter pattern
- **UI**: Modern SaaS design with dark mode

### Key Features
- ✅ Tab-based navigation (no page reloads)
- ✅ Multi-model AI support (OpenAI, Claude, DeepSeek, Local LLMs)
- ✅ Side-by-side model comparison
- ✅ Custom provider registration
- ✅ Persistent conversations
- ✅ Developer utilities
- ✅ File analysis
- ✅ Usage tracking

## 📁 Project Structure

```
DevMind/
├── backend/
│   ├── services/
│   │   └── ai/
│   │       ├── BaseProvider.js          # Abstract provider base
│   │       ├── AIOrchestrator.js        # Provider manager
│   │       └── providers/
│   │           ├── OpenAIProvider.js
│   │           ├── AnthropicProvider.js
│   │           ├── DeepSeekProvider.js
│   │           └── LocalLLMProvider.js
│   ├── routes/
│   │   └── ai.js                        # Unified AI API
│   ├── server.js
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   │   ├── DashboardLayout.tsx      # Main layout
│   │   │   └── tabs/
│   │   │       ├── AIChatTab.tsx
│   │   │       ├── PromptLabTab.tsx
│   │   │       ├── ModelsTab.tsx
│   │   │       ├── DevUtilitiesTab.tsx
│   │   │       ├── FileAnalyzerTab.tsx
│   │   │       └── UsageTab.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx                  # Tab router
│   │   └── ...
│   └── ...
│
├── ARCHITECTURE.md                      # Detailed architecture docs
└── README.md
```

## 🚀 Quick Start

### 🆓 FREE Option: Use Local Ollama (No API Key Needed!)

**Agar aap free mein use karna chahte hain, toh Ollama install karein:**

```bash
# Quick setup script run karein
./setup-ollama.sh

# Ya manually:
curl -fsSL https://ollama.com/install.sh | sh
ollama serve
ollama pull llama3.2
```

**Phir backend/.env mein:**
```env
USE_LOCAL_OLLAMA=true
OLLAMA_LOCAL_URL=http://localhost:11434
AI_MODEL=llama3.2
```

**Detailed guide:** See [FREE_MODEL_TRAINING_GUIDE.md](./FREE_MODEL_TRAINING_GUIDE.md)

---

### Prerequisites
- Node.js 18+ and npm/yarn
- **Option 1 (FREE):** Ollama for local models (no API key needed!)
- **Option 2:** At least one AI API key (OpenAI, Anthropic, or DeepSeek)

### Step 1: Backend Setup

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env and add your API keys
```

**Backend .env Configuration:**

**Option 1: FREE Local Ollama (Recommended for free usage)**
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# FREE - No API key needed!
USE_LOCAL_OLLAMA=true
OLLAMA_LOCAL_URL=http://localhost:11434
AI_MODEL=llama3.2
```

**Option 2: Cloud API (Paid)**
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Add at least one provider:
OPENAI_API_KEY=sk-...
# OR
ANTHROPIC_API_KEY=sk-ant-...
# OR
DEEPSEEK_API_KEY=...
```

### Step 2: Start Backend

```bash
npm run dev
# Backend runs on http://localhost:5000

# OR use the restart script (after updating .env):
./restart.sh
```

**Important**: After updating API keys in `.env`, you MUST restart the backend server for changes to take effect!

### Step 3: Frontend Setup

```bash
cd frontend
npm install

# Copy environment (optional, defaults work)
cp .env.example .env
```

**Frontend .env (optional):**
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

### Step 4: Start Frontend

```bash
npm run dev
# Frontend runs on http://localhost:3000
```

### Step 5: Access DevMind

1. Navigate to `http://localhost:3000`
2. Login with your email
3. Start using DevMind!

## 📖 Usage Guide

### AI Chat Tab
- Select provider and model from dropdowns
- Toggle system prompt editor
- Chat with persistent conversation history
- Clear chat anytime

### Prompt Lab Tab
- Enter system and user prompts
- Select multiple providers
- Run comparison to see side-by-side results
- Save prompt templates for reuse

### Models Tab
- View all configured providers
- Add custom providers (OpenAI, Anthropic, DeepSeek, Local)
- Configure:
  - Base URL
  - API Key (optional for local)
  - Context size
  - Token cost

### Dev Utilities Tab
- **JSON Formatter**: Format and minify JSON
- **API Tester**: Test REST APIs with custom methods/headers
- **Regex Tester**: Test regex patterns
- **Error Analyzer**: Analyze error stack traces
- **SQL Explainer**: Explain SQL queries

### File Analyzer Tab
- Upload code files
- Get analysis:
  - Language detection
  - Line/word count
  - Complexity estimation
  - Function/comment detection

### Usage & Costs Tab
- View usage statistics
- Track requests, tokens, and costs
- Monitor provider usage

## 🔧 Adding Local LLMs

### Using Ollama

1. Install Ollama: https://ollama.ai
2. Pull a model: `ollama pull llama2`
3. In DevMind Models tab:
   - Type: Local LLM
   - Name: Ollama
   - Base URL: `http://localhost:11434`
   - API Key: (leave empty)

### Using LM Studio

1. Install LM Studio: https://lmstudio.ai
2. Start local server
3. In DevMind Models tab:
   - Type: Local LLM
   - Name: LM Studio
   - Base URL: `http://localhost:1234/v1`
   - API Key: (leave empty)

## 🏛️ Architecture Highlights

### Adapter Pattern
All AI providers implement the `BaseProvider` interface, making it easy to add new providers:

```javascript
class CustomProvider extends BaseProvider {
  async chat({ model, messages, systemPrompt, options }) {
    // Implementation
  }
}
```

### Unified API
Single endpoint handles all providers:
- `POST /api/ai/chat` - Single provider
- `POST /api/ai/chat/multiple` - Multi-provider comparison
- `GET /api/ai/providers` - List providers
- `POST /api/ai/providers` - Register custom provider

### Tab-Based Navigation
- No page reloads
- State persistence
- Smooth transitions
- Better performance

## 🔒 Security

- ✅ API keys stored only in backend
- ✅ CORS configured
- ✅ Rate limiting (200 req/15min)
- ✅ Input validation
- ✅ Error sanitization

## 📊 API Endpoints

### POST `/api/ai/chat`
Single provider chat request.

**Request:**
```json
{
  "providerId": "openai",
  "model": "gpt-4",
  "message": "Hello",
  "conversationHistory": [],
  "systemPrompt": "You are helpful",
  "options": { "temperature": 0.7 }
}
```

**Response:**
```json
{
  "success": true,
  "content": "Hello! How can I help?",
  "model": "gpt-4",
  "usage": { "prompt_tokens": 10, "completion_tokens": 8 },
  "provider": "openai"
}
```

### POST `/api/ai/chat/multiple`
Compare multiple providers.

**Request:**
```json
{
  "providerIds": ["openai", "anthropic"],
  "message": "Explain React hooks",
  "systemPrompt": "You are a coding assistant"
}
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "providerId": "openai",
      "success": true,
      "content": "...",
      "model": "gpt-4"
    },
    {
      "providerId": "anthropic",
      "success": true,
      "content": "...",
      "model": "claude-3-5-sonnet"
    }
  ]
}
```

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev  # Auto-reload on changes
```

### Frontend Development
```bash
cd frontend
npm run dev  # Next.js dev server
```

### Building for Production

**Backend:**
```bash
cd backend
npm install --production
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

## 📝 Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `FRONTEND_URL` - Frontend origin for CORS
- `OPENAI_API_KEY` - OpenAI API key (optional)
- `ANTHROPIC_API_KEY` - Anthropic API key (optional)
- `DEEPSEEK_API_KEY` - DeepSeek API key (optional)

### Frontend (.env)
- `NEXT_PUBLIC_BACKEND_URL` - Backend API URL (default: http://localhost:5000)

## 🚀 Deployment

### Backend
- Deploy to any Node.js hosting (Heroku, Railway, Render, etc.)
- Set environment variables
- Ensure CORS allows your frontend domain

### Frontend
- Deploy to Vercel, Netlify, or any static hosting
- Set `NEXT_PUBLIC_BACKEND_URL` to your backend URL
- Build command: `npm run build`
- Start command: `npm start`

## 🔄 Future Enhancements

- [ ] Database integration for conversations
- [ ] Streaming responses
- [ ] User authentication & projects
- [ ] Plugin system for custom providers
- [ ] Advanced file analysis with AI
- [ ] Code generation features
- [ ] Team collaboration

## 📄 License

ISC

## 🤝 Contributing

This is a production-ready starter platform. Feel free to customize and extend for your needs.

---

**Built with ❤️ - DevMind AI Developer Platform**
# devmind
