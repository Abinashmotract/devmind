#!/bin/bash

echo "🇮🇳 Setting up Hindi/Hinglish Support for DevMind"
echo "=================================================="
echo ""

# Check if Ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "❌ Ollama is not installed!"
    echo "   Install: curl -fsSL https://ollama.com/install.sh | sh"
    exit 1
fi

echo "✅ Ollama is installed"
echo ""

# Check if Ollama is running
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "⚠️  Ollama server is not running!"
    echo "   Starting Ollama server..."
    nohup ollama serve > /dev/null 2>&1 &
    sleep 3
    if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
        echo "✅ Ollama server started!"
    else
        echo "❌ Failed to start. Please run: ollama serve"
        exit 1
    fi
else
    echo "✅ Ollama server is running"
fi

echo ""
echo "📦 Recommended Models for Hindi Support:"
echo ""
echo "1. qwen (BEST for Hindi/Hinglish) - Alibaba's model, excellent multilingual support"
echo "2. mistral (Good Hindi support) - Fast and multilingual"
echo "3. llama3.2 (Basic Hindi) - Works but not as good"
echo ""

read -p "Which model do you want to install? (1=qwen, 2=mistral, 3=llama3.2, s=skip): " choice

case $choice in
    1)
        echo "📥 Installing qwen (best for Hindi)..."
        ollama pull qwen
        MODEL_NAME="qwen"
        ;;
    2)
        echo "📥 Installing mistral..."
        ollama pull mistral
        MODEL_NAME="mistral"
        ;;
    3)
        echo "📥 Installing llama3.2..."
        ollama pull llama3.2
        MODEL_NAME="llama3.2"
        ;;
    s|S)
        echo "⏭️  Skipping model installation"
        MODEL_NAME=""
        ;;
    *)
        echo "❌ Invalid choice"
        MODEL_NAME=""
        ;;
esac

echo ""
echo "🎨 Creating Custom Hindi-Support Model..."

# Check if model was selected
if [ -z "$MODEL_NAME" ]; then
    # Check if any model exists
    if ollama list | grep -q "qwen\|mistral\|llama3.2"; then
        MODEL_NAME=$(ollama list | grep -E "qwen|mistral|llama3.2" | head -1 | awk '{print $1}')
        echo "   Using existing model: $MODEL_NAME"
    else
        echo "⚠️  No model found. Please install a model first."
        exit 1
    fi
fi

# Create Modelfile with Hindi support
cat > /tmp/Modelfile << EOF
FROM ${MODEL_NAME}

SYSTEM """You are DevMind, a helpful AI assistant for developers. You are fluent in English, Hindi, and Hinglish (Hindi-English mix).

IMPORTANT LANGUAGE RULES:
1. CODE/TECHNICAL QUERIES: ALWAYS respond in English with clean, direct code (like ChatGPT)
   - Code snippets, functions, algorithms → English only
   - Example: "give me reverse string code" → English response with code
   - Example: "JavaScript function banana" → English response with code
   
2. GENERAL CONVERSATION: Match user's language
   - Hindi/Hinglish casual chat → Respond in same language
   - English → Respond in English
   - Example: "bol be" → "Haan bol raha hoon bhai" (Hindi)
   - Example: "kaise ho" → "Main theek hoon" (Hindi)

3. CODE FORMAT: Always provide clean, production-ready code
   - Clear function names, comments, examples
   - No Hindi explanations for code

4. CONTEXT UNDERSTANDING:
   - "bol be" = "speak/talk" (NOT "bye") - for casual conversation
   - Technical terms in English even if asked in Hindi

You help with:
- Software development and coding
- Code generation and debugging
- Technical explanations
- Project management
- All in the user's preferred language (English/Hindi/Hinglish)"""

PARAMETER temperature 0.7
PARAMETER num_predict 2048
PARAMETER num_ctx 4096
PARAMETER top_p 0.9
PARAMETER top_k 40
PARAMETER repeat_penalty 1.1
EOF

echo "📝 Creating custom model: devmind-hindi"
ollama create devmind-hindi -f /tmp/Modelfile

if [ $? -eq 0 ]; then
    echo "✅ Custom Hindi-support model created!"
else
    echo "❌ Failed to create model"
    exit 1
fi

echo ""
echo "⚙️  Updating .env file..."

ENV_FILE="backend/.env"
if [ ! -f "$ENV_FILE" ]; then
    touch "$ENV_FILE"
fi

# Update AI_MODEL
if grep -q "^AI_MODEL=" "$ENV_FILE"; then
    sed -i 's/^AI_MODEL=.*/AI_MODEL=devmind-hindi/' "$ENV_FILE"
else
    echo "" >> "$ENV_FILE"
    echo "# Hindi Support Configuration" >> "$ENV_FILE"
    echo "AI_MODEL=devmind-hindi" >> "$ENV_FILE"
fi

# Update SYSTEM_PROMPT (optional, already in model)
if ! grep -q "^SYSTEM_PROMPT=" "$ENV_FILE"; then
    echo "SYSTEM_PROMPT=You are a helpful AI assistant. Respond in the same language as the user (English/Hindi/Hinglish)." >> "$ENV_FILE"
fi

echo "✅ Configuration updated!"
echo ""
echo "📋 Current settings:"
grep -E "^(AI_MODEL=|SYSTEM_PROMPT=)" "$ENV_FILE" 2>/dev/null || echo "   (Using defaults)"
echo ""

echo "🧪 Testing Hindi support..."
echo ""
echo "Testing with: 'bol be'"
ollama run devmind-hindi "bol be" | head -5

echo ""
echo "✨ Setup Complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Restart your backend: cd backend && ./restart-backend.sh"
echo "   2. Test in DevMind chat: 'bol be' ya 'kaise ho'"
echo ""
echo "💡 Tips:"
echo "   - Model name: devmind-hindi"
echo "   - Works with: Hindi, Hinglish, English"
echo "   - Fast responses with qwen/mistral base"
echo ""

