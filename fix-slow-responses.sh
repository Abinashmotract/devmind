#!/bin/bash

echo "🔧 Fixing Slow Ollama Responses"
echo "================================"
echo ""

# Check if .env file exists
ENV_FILE="backend/.env"
if [ ! -f "$ENV_FILE" ]; then
    echo "📝 Creating .env file..."
    touch "$ENV_FILE"
fi

echo "⚙️  Optimizing configuration..."

# Add/update optimization settings
if grep -q "OLLAMA_NUM_PREDICT" "$ENV_FILE"; then
    # Update existing
    sed -i 's/^OLLAMA_NUM_PREDICT=.*/OLLAMA_NUM_PREDICT=1024/' "$ENV_FILE"
else
    # Add new
    echo "" >> "$ENV_FILE"
    echo "# Ollama Performance Optimizations" >> "$ENV_FILE"
    echo "OLLAMA_NUM_PREDICT=1024" >> "$ENV_FILE"
fi

if grep -q "OLLAMA_TIMEOUT" "$ENV_FILE"; then
    sed -i 's/^OLLAMA_TIMEOUT=.*/OLLAMA_TIMEOUT=300000/' "$ENV_FILE"  # 5 minutes for complex queries
else
    echo "OLLAMA_TIMEOUT=300000" >> "$ENV_FILE"
fi

if grep -q "USE_LOCAL_OLLAMA" "$ENV_FILE"; then
    sed -i 's/^USE_LOCAL_OLLAMA=.*/USE_LOCAL_OLLAMA=true/' "$ENV_FILE"
else
    echo "USE_LOCAL_OLLAMA=true" >> "$ENV_FILE"
fi

# Check current model
CURRENT_MODEL=$(grep "^AI_MODEL=" "$ENV_FILE" | cut -d'=' -f2 || echo "auto")

if [ "$CURRENT_MODEL" = "auto" ] || [ -z "$CURRENT_MODEL" ]; then
    echo ""
    echo "💡 Model Recommendation:"
    echo "   Current: Using default (llama3.2 - can be slow)"
    echo ""
    echo "   For faster responses, use a smaller model:"
    echo "   1. Fastest: ollama pull phi"
    echo "   2. Very fast: ollama pull gemma:2b"
    echo ""
    read -p "   Do you want to set AI_MODEL=phi? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if grep -q "^AI_MODEL=" "$ENV_FILE"; then
            sed -i 's/^AI_MODEL=.*/AI_MODEL=phi/' "$ENV_FILE"
        else
            echo "AI_MODEL=phi" >> "$ENV_FILE"
        fi
        echo "   ✅ Set AI_MODEL=phi"
        echo "   📥 Installing phi model (this may take a few minutes)..."
        ollama pull phi
    fi
else
    echo "   Current model: $CURRENT_MODEL"
fi

echo ""
echo "✅ Configuration updated!"
echo ""
echo "📋 Current settings:"
grep -E "^(OLLAMA_|AI_MODEL=|USE_LOCAL_OLLAMA)" "$ENV_FILE" 2>/dev/null || echo "   (Using defaults)"
echo ""

# Check if Ollama is running
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✅ Ollama server is running"
else
    echo "⚠️  Ollama server is not running!"
    echo "   Start it: ollama serve"
    echo "   Or: nohup ollama serve > /dev/null 2>&1 &"
fi

echo ""
echo "🔄 Next steps:"
echo "   1. Restart your backend server"
echo "   2. Try your query again"
echo ""
echo "💡 For complex queries (like project setup):"
echo "   - The system will automatically use more tokens and time"
echo "   - Frontend timeout is now 3 minutes"
echo "   - Backend timeout is 5 minutes for complex queries"
echo ""
echo "✨ Done! Your setup is now optimized for faster responses."

