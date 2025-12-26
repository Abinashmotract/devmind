#!/bin/bash

# DevMind - Ollama Setup Script
# Yeh script Ollama install karega aur setup karega free local models ke liye

set -e

echo "🚀 DevMind - Ollama Setup Script"
echo "=================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Ollama is already installed
if command -v ollama &> /dev/null; then
    echo -e "${GREEN}✅ Ollama already installed!${NC}"
    ollama --version
    echo ""
else
    echo -e "${YELLOW}📦 Installing Ollama...${NC}"
    
    # Detect OS
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo "Detected: Linux"
        curl -fsSL https://ollama.com/install.sh | sh
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        echo "Detected: macOS"
        if command -v brew &> /dev/null; then
            brew install ollama
        else
            echo -e "${RED}❌ Homebrew not found. Please install Homebrew first:${NC}"
            echo "   /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
            exit 1
        fi
    else
        echo -e "${RED}❌ Unsupported OS. Please install Ollama manually from:${NC}"
        echo "   https://ollama.com/download"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Ollama installed successfully!${NC}"
    echo ""
fi

# Check if Ollama server is running
echo -e "${YELLOW}🔍 Checking Ollama server status...${NC}"
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Ollama server is running!${NC}"
else
    echo -e "${YELLOW}⚠️  Ollama server is not running. Starting it...${NC}"
    
    # Try to start Ollama
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux: Start in background
        nohup ollama serve > /tmp/ollama.log 2>&1 &
        sleep 3
        
        # Check if started
        if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
            echo -e "${GREEN}✅ Ollama server started!${NC}"
        else
            echo -e "${YELLOW}⚠️  Please start Ollama manually:${NC}"
            echo "   ollama serve"
            echo ""
            echo "   Or run in background:"
            echo "   nohup ollama serve > /tmp/ollama.log 2>&1 &"
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS: Use launchd or manual start
        echo -e "${YELLOW}⚠️  Please start Ollama manually:${NC}"
        echo "   ollama serve"
        echo ""
        echo "   Or install as service:"
        echo "   brew services start ollama"
    fi
fi

echo ""

# Ask user which model to download
echo -e "${YELLOW}📥 Which model would you like to download?${NC}"
echo "1. llama3.2 (Recommended - Best balance, ~2GB)"
echo "2. phi (Very fast, small - ~1.5GB)"
echo "3. gemma:2b (Google's small model - ~1.5GB)"
echo "4. mistral (Good quality - ~4GB)"
echo "5. codellama (Best for coding - ~4GB)"
echo "6. Skip (Download later)"
echo ""
read -p "Enter choice (1-6): " choice

case $choice in
    1)
        echo -e "${YELLOW}📥 Downloading llama3.2...${NC}"
        ollama pull llama3.2
        MODEL_NAME="llama3.2"
        ;;
    2)
        echo -e "${YELLOW}📥 Downloading phi...${NC}"
        ollama pull phi
        MODEL_NAME="phi"
        ;;
    3)
        echo -e "${YELLOW}📥 Downloading gemma:2b...${NC}"
        ollama pull gemma:2b
        MODEL_NAME="gemma:2b"
        ;;
    4)
        echo -e "${YELLOW}📥 Downloading mistral...${NC}"
        ollama pull mistral
        MODEL_NAME="mistral"
        ;;
    5)
        echo -e "${YELLOW}📥 Downloading codellama...${NC}"
        ollama pull codellama
        MODEL_NAME="codellama"
        ;;
    6)
        echo -e "${YELLOW}⏭️  Skipping model download${NC}"
        MODEL_NAME=""
        ;;
    *)
        echo -e "${RED}❌ Invalid choice${NC}"
        MODEL_NAME=""
        ;;
esac

echo ""

# Create custom DevMind model if user wants
echo -e "${YELLOW}🎨 Would you like to create a custom DevMind model? (y/n)${NC}"
read -p "Enter choice: " create_custom

if [[ "$create_custom" == "y" || "$create_custom" == "Y" ]]; then
    if [[ -z "$MODEL_NAME" ]]; then
        MODEL_NAME="llama3.2"
        echo -e "${YELLOW}📥 Downloading llama3.2 as base model...${NC}"
        ollama pull llama3.2
    fi
    
    echo -e "${YELLOW}📝 Creating custom DevMind model...${NC}"
    
    # Create Modelfile
    cat > /tmp/Modelfile << EOF
FROM ${MODEL_NAME}

SYSTEM """You are DevMind, a helpful AI assistant specialized in:
- Software development and coding
- Code generation and debugging
- Technical explanations
- Project management and planning

You respond in a friendly, professional manner and always try to help developers solve their problems.
You can respond in both English and Hindi/Hinglish as needed."""

PARAMETER temperature 0.7
PARAMETER num_predict 4096
PARAMETER num_ctx 4096
EOF
    
    ollama create devmind-custom -f /tmp/Modelfile
    echo -e "${GREEN}✅ Custom model 'devmind-custom' created!${NC}"
    rm /tmp/Modelfile
fi

echo ""

# Update .env file
echo -e "${YELLOW}⚙️  Updating backend/.env file...${NC}"
cd "$(dirname "$0")/backend" || exit

if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << EOF
# Ollama Local Configuration (FREE - No API key needed!)
USE_LOCAL_OLLAMA=true
OLLAMA_LOCAL_URL=http://localhost:11434
AI_MODEL=${MODEL_NAME:-llama3.2}

# Optional: Cloud API keys (comment out to use free local Ollama)
# AI_API_KEY=your_api_key_here
# OPENAI_API_KEY=your_openai_key
# ANTHROPIC_API_KEY=your_anthropic_key

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
EOF
    echo -e "${GREEN}✅ Created .env file${NC}"
else
    # Update existing .env
    if ! grep -q "USE_LOCAL_OLLAMA" .env; then
        echo "" >> .env
        echo "# Ollama Local Configuration (FREE)" >> .env
        echo "USE_LOCAL_OLLAMA=true" >> .env
        echo "OLLAMA_LOCAL_URL=http://localhost:11434" >> .env
        echo "AI_MODEL=${MODEL_NAME:-llama3.2}" >> .env
        echo -e "${GREEN}✅ Updated .env file${NC}"
    else
        echo -e "${YELLOW}⚠️  .env already has Ollama configuration${NC}"
    fi
fi

echo ""
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo ""
echo "📋 Next Steps:"
echo "1. Make sure Ollama server is running:"
echo "   ollama serve"
echo ""
echo "2. Test your model:"
if [[ "$create_custom" == "y" || "$create_custom" == "Y" ]]; then
    echo "   ollama run devmind-custom 'Hello, test message'"
else
    echo "   ollama run ${MODEL_NAME:-llama3.2} 'Hello, test message'"
fi
echo ""
echo "3. Restart DevMind backend:"
echo "   cd backend && ./restart-backend.sh"
echo ""
echo "4. Open DevMind app and start chatting (FREE, no API key needed!)"
echo ""
echo "📚 For more info, see: FREE_MODEL_TRAINING_GUIDE.md"
echo ""

