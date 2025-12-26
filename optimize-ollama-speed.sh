#!/bin/bash

echo "🚀 Ollama Speed Optimization Checker"
echo "====================================="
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
    echo "   Start it: ollama serve"
    echo "   Or run in background: nohup ollama serve > /dev/null 2>&1 &"
    echo ""
else
    echo "✅ Ollama server is running"
    echo ""
fi

# Check installed models
echo "📦 Installed Models:"
ollama list 2>/dev/null | tail -n +2 || echo "   No models found"
echo ""

# Recommend fast models
echo "💡 Fast Model Recommendations:"
echo "   For fastest responses, use one of these:"
echo "   - phi (fastest, ~2GB): ollama pull phi"
echo "   - gemma:2b (very fast, ~2GB): ollama pull gemma:2b"
echo "   - qwen:1.5b (fast, ~1GB): ollama pull qwen:1.5b"
echo ""

# Check GPU availability
if command -v nvidia-smi &> /dev/null; then
    echo "🎮 GPU Status:"
    nvidia-smi --query-gpu=name,memory.total --format=csv,noheader | head -1
    echo "   ✅ GPU detected - Ollama will use it automatically"
else
    echo "💻 Running on CPU (GPU not detected)"
    echo "   Note: CPU is slower but still works"
fi
echo ""

# Check system resources
echo "💾 System Resources:"
if command -v free &> /dev/null; then
    RAM_AVAILABLE=$(free -g | awk '/^Mem:/{print $7}')
    echo "   Available RAM: ${RAM_AVAILABLE}GB"
    if [ "$RAM_AVAILABLE" -lt 4 ]; then
        echo "   ⚠️  Low RAM - Use small models (phi, gemma:2b)"
    else
        echo "   ✅ Sufficient RAM for medium models"
    fi
fi
echo ""

# Check .env file
ENV_FILE="backend/.env"
if [ -f "$ENV_FILE" ]; then
    echo "⚙️  Current Configuration (.env):"
    if grep -q "OLLAMA_NUM_PREDICT" "$ENV_FILE"; then
        grep "OLLAMA_NUM_PREDICT" "$ENV_FILE"
    else
        echo "   OLLAMA_NUM_PREDICT not set (using default: 1024)"
    fi
    
    if grep -q "AI_MODEL" "$ENV_FILE"; then
        grep "AI_MODEL" "$ENV_FILE"
    else
        echo "   AI_MODEL not set (using default: llama3.2)"
    fi
    echo ""
    
    echo "💡 Optimization Tips:"
    echo "   Add to $ENV_FILE for faster responses:"
    echo "   OLLAMA_NUM_PREDICT=512"
    echo "   AI_MODEL=phi"
    echo "   OLLAMA_TIMEOUT=60000"
else
    echo "📝 No .env file found"
    echo "   Create $ENV_FILE with:"
    echo "   USE_LOCAL_OLLAMA=true"
    echo "   AI_MODEL=phi"
    echo "   OLLAMA_NUM_PREDICT=512"
    echo "   OLLAMA_TIMEOUT=60000"
fi
echo ""

# Performance test
echo "🧪 Quick Performance Test:"
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "   Testing response time..."
    START_TIME=$(date +%s%N)
    ollama run phi "hi" > /dev/null 2>&1 || ollama run llama3.2 "hi" > /dev/null 2>&1
    END_TIME=$(date +%s%N)
    DURATION=$(( (END_TIME - START_TIME) / 1000000 ))
    
    if [ "$DURATION" -lt 5000 ]; then
        echo "   ✅ Excellent! Response time: ${DURATION}ms"
    elif [ "$DURATION" -lt 15000 ]; then
        echo "   ✅ Good! Response time: ${DURATION}ms"
    else
        echo "   ⚠️  Slow response: ${DURATION}ms"
        echo "   💡 Try: ollama pull phi (smaller model)"
    fi
else
    echo "   ⚠️  Cannot test - Ollama server not running"
fi
echo ""

echo "✨ Optimization Complete!"
echo ""
echo "📚 For more details, see: FREE_MODEL_TRAINING_GUIDE.md"

