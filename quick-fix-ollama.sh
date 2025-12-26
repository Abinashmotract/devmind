#!/bin/bash
echo "🔧 Quick Fix: Setting up Ollama for DevMind"
echo ""

# Check if Ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "📦 Installing Ollama..."
    curl -fsSL https://ollama.com/install.sh | sh
else
    echo "✅ Ollama is already installed"
fi

# Check if Ollama is running
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✅ Ollama server is already running"
else
    echo "🚀 Starting Ollama server..."
    nohup ollama serve > /tmp/ollama.log 2>&1 &
    sleep 3
    
    if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
        echo "✅ Ollama server started!"
    else
        echo "⚠️  Please start Ollama manually: ollama serve"
    fi
fi

# Check if model exists
if ollama list | grep -q "llama3.2"; then
    echo "✅ Model llama3.2 is already available"
else
    echo "📥 Downloading llama3.2 model (this may take a few minutes)..."
    ollama pull llama3.2
fi

echo ""
echo "✅ Setup complete! Now restart your backend:"
echo "   cd backend && ./restart-backend.sh"
