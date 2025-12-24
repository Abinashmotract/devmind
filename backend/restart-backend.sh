#!/bin/bash

echo "🔄 Restarting DevMind Backend Server..."

# Kill existing backend processes
echo "Stopping existing backend processes..."
pkill -f "node.*server.js" 2>/dev/null
pkill -f "node.*dev" 2>/dev/null
sleep 2

# Navigate to backend directory
cd "$(dirname "$0")" || exit 1

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env file not found!"
    echo "Creating .env from template..."
    cat > .env << EOF
# OpenAI API
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_BASE_URL=https://api.openai.com/v1

# Anthropic API
ANTHROPIC_API_KEY=your_anthropic_api_key_here
ANTHROPIC_BASE_URL=https://api.anthropic.com/v1

# DeepSeek API
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1

# Ollama Cloud
OLLAMA_API_KEY=your_ollama_api_key_here
OLLAMA_BASE_URL=https://api.ollama.com/v1

# Hugging Face
HUGGINGFACE_API_KEY=your_huggingface_api_key_here
HUGGINGFACE_BASE_URL=https://api-inference.huggingface.co
HUGGINGFACE_DEFAULT_MODEL=meta-llama/Llama-2-7b-chat-hf

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
EOF
    echo "✅ Created .env file. Please update it with your API keys!"
fi

# Start backend server
echo "Starting backend server..."
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!

sleep 3

# Check if server started successfully
if curl -s http://localhost:5000/health > /dev/null 2>&1; then
    echo "✅ Backend server started successfully!"
    echo "📡 Server running on http://localhost:5000"
    echo "📋 Logs: tail -f /tmp/backend.log"
    echo ""
    echo "🔍 Checking providers..."
    curl -s http://localhost:5000/api/ai/providers | jq '.' 2>/dev/null || curl -s http://localhost:5000/api/ai/providers
else
    echo "❌ Failed to start backend server"
    echo "📋 Check logs: tail -f /tmp/backend.log"
    exit 1
fi

