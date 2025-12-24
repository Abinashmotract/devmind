#!/bin/bash

# AI Chat Application Setup Script

echo "🚀 Setting up AI Chat Application..."
echo ""

# Backend setup
echo "📦 Setting up backend..."
cd backend
if [ ! -f .env ]; then
    echo "Creating backend .env file..."
    cat > .env << EOF
# Backend Environment Variables
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# AI API Configuration
# For Anthropic Claude:
AI_API_URL=https://api.anthropic.com/v1/messages
AI_API_KEY=your_anthropic_api_key_here
AI_MODEL=auto

# System Prompt
SYSTEM_PROMPT=You are a helpful AI assistant for developers.
EOF
    echo "✅ Backend .env created. Please edit backend/.env and add your API key."
else
    echo "⚠️  Backend .env already exists, skipping..."
fi

echo "Installing backend dependencies..."
npm install
cd ..

# Frontend setup
echo ""
echo "📦 Setting up frontend..."
cd frontend
if [ ! -f .env ]; then
    echo "Creating frontend .env file..."
    cat > .env << EOF
# Frontend Environment Variables
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
EOF
    echo "✅ Frontend .env created."
else
    echo "⚠️  Frontend .env already exists, skipping..."
fi

echo "Installing frontend dependencies..."
npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Edit backend/.env and add your AI_API_KEY"
echo "2. Start backend: cd backend && npm run dev"
echo "3. Start frontend: cd frontend && npm run dev"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"

