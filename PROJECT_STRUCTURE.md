# Project Structure Overview

## Complete File Tree

```
DevMind/
├── backend/
│   ├── routes/
│   │   └── chat.js              # POST /api/ai/chat endpoint
│   ├── services/
│   │   └── aiService.js         # AI API integration logic
│   ├── server.js                # Express server setup
│   ├── package.json             # Backend dependencies
│   ├── .gitignore              # Git ignore rules
│   └── .env                    # Environment variables (create from example)
│
├── frontend/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx        # Login page (email only)
│   │   ├── dashboard/
│   │   │   └── page.tsx        # Dashboard page
│   │   ├── chat/
│   │   │   └── page.tsx        # AI Chat interface
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page (redirects)
│   │   └── globals.css         # Global styles + Tailwind
│   ├── next.config.js          # Next.js configuration
│   ├── tailwind.config.js      # Tailwind CSS config
│   ├── postcss.config.js       # PostCSS config
│   ├── tsconfig.json           # TypeScript config
│   ├── package.json            # Frontend dependencies
│   ├── .gitignore             # Git ignore rules
│   └── .env                   # Environment variables (create from example)
│
├── README.md                   # Main documentation
├── PROJECT_STRUCTURE.md        # This file
└── setup.sh                    # Automated setup script
```

## Key Components

### Backend (`/backend`)

1. **server.js**
   - Express server initialization
   - CORS configuration
   - Rate limiting middleware
   - Error handling
   - Health check endpoint

2. **routes/chat.js**
   - POST `/api/ai/chat` endpoint
   - Request validation
   - Error handling
   - Response formatting

3. **services/aiService.js**
   - AI API communication
   - Supports Anthropic and OpenRouter
   - Conversation history management
   - Model selection (auto or specific)

### Frontend (`/frontend`)

1. **app/login/page.tsx**
   - Email-based login
   - LocalStorage-based session
   - Form validation

2. **app/dashboard/page.tsx**
   - User dashboard
   - Navigation to chat
   - Logout functionality

3. **app/chat/page.tsx**
   - ChatGPT-like interface
   - Message history
   - Real-time AI responses
   - Loading states
   - Error handling

## Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
AI_API_URL=https://api.anthropic.com/v1/messages
AI_API_KEY=your_key_here
AI_MODEL=auto
SYSTEM_PROMPT=You are a helpful AI assistant for developers.
```

### Frontend (.env)
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

## API Flow

1. User types message in frontend
2. Frontend sends POST to `/api/ai/chat` (backend)
3. Backend validates request
4. Backend calls AI API with API key
5. Backend returns response to frontend
6. Frontend displays message

**Security**: API key never exposed to frontend!

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, ES Modules
- **AI**: Claude-compatible APIs (Anthropic, OpenRouter)
- **Security**: Rate limiting, CORS, input validation

