# Free Model Training Guide - Ollama ke Saath

Yeh guide aapko dikhayega ki kaise aap apna custom model train kar sakte hain **bilkul free** Ollama ke saath, bina kisi paid API key ke.

## Table of Contents
1. [Ollama Install Karna](#ollama-install-karna)
2. [Basic Model Use Karna](#basic-model-use-karna)
3. [Custom Model Train Karna](#custom-model-train-karna)
4. [Fine-tuning with Modelfile](#fine-tuning-with-modelfile)
5. [Advanced Training](#advanced-training)
6. [DevMind mein Use Karna](#devmind-mein-use-karna)

---

## Ollama Install Karna

### Linux/Ubuntu:
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### macOS:
```bash
brew install ollama
```

### Windows:
Download from: https://ollama.com/download

### Verify Installation:
```bash
ollama --version
```

### Start Ollama Server:
```bash
ollama serve
```

**Note:** Ollama server background mein run karega. Terminal ko open rakhein ya systemd service setup karein.

---

## Basic Model Use Karna

### Available Models List:
```bash
ollama list
```

### Popular Free Models Download Karna:

```bash
# Small & Fast Models (2-4GB RAM)
ollama pull llama3.2          # Latest, best quality
ollama pull phi               # Very fast, small
ollama pull gemma:2b          # Google's small model

# Medium Models (4-8GB RAM)
ollama pull mistral           # Good balance
ollama pull codellama         # Coding ke liye best
ollama pull qwen              # Alibaba's model

# Large Models (8GB+ RAM)
ollama pull llama3            # High quality
ollama pull mixtral           # Mixture of experts
```

### Test Model:
```bash
ollama run llama3.2 "Hello, kaise ho?"
```

---

## Custom Model Train Karna

### Method 1: Modelfile se Custom Model (Easiest)

Yeh method aapko allow karta hai apne custom system prompt, temperature, aur other settings ke saath model customize karne ke liye.

#### Step 1: Modelfile Banana

```bash
# Modelfile create karein
cat > Modelfile << 'EOF'
FROM llama3.2

# System prompt - yeh define karta hai model ka behavior
SYSTEM """You are DevMind, a helpful AI assistant specialized in:
- Software development
- Code generation and debugging
- Technical explanations
- Project management

You respond in a friendly, professional manner and always try to help developers solve their problems."""

# Temperature - creativity level (0.0 to 1.0)
PARAMETER temperature 0.7

# Max tokens in response
PARAMETER num_predict 4096

# Top-p sampling
PARAMETER top_p 0.9

# Context window size
PARAMETER num_ctx 4096
EOF
```

#### Step 2: Custom Model Create Karna

```bash
ollama create devmind-custom -f Modelfile
```

#### Step 3: Test Karna

```bash
ollama run devmind-custom "Mujhe Python code chahiye fibonacci series ke liye"
```

---

### Method 2: Fine-tuning with Training Data (Advanced)

Agar aap chahte hain ki model specific data se train ho, toh aapko fine-tuning karni hogi.

#### Step 1: Training Data Prepare Karna

Training data JSON format mein honi chahiye. Example:

```json
[
  {
    "instruction": "Python mein fibonacci series kaise banayein?",
    "input": "",
    "output": "def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)\n\n# Usage\nfor i in range(10):\n    print(fibonacci(i))"
  },
  {
    "instruction": "React component kaise banayein?",
    "input": "",
    "output": "import React from 'react';\n\nfunction MyComponent() {\n  return <div>Hello World</div>;\n}\n\nexport default MyComponent;"
  }
]
```

#### Step 2: Training Script Banana

```bash
cat > train_model.sh << 'EOF'
#!/bin/bash

# Base model pull karein
ollama pull llama3.2

# Training data file
TRAINING_DATA="training_data.json"
MODEL_NAME="devmind-trained"

# Convert training data to Ollama format
# Note: Ollama directly fine-tuning support nahi karta, 
# lekin aap Modelfile mein examples add kar sakte hain

# Alternative: Use llama.cpp for fine-tuning
echo "For advanced fine-tuning, use llama.cpp or similar tools"
echo "Then import the fine-tuned model into Ollama"
EOF

chmod +x train_model.sh
```

#### Step 3: Using llama.cpp for Fine-tuning

```bash
# llama.cpp clone karein
git clone https://github.com/ggerganov/llama.cpp.git
cd llama.cpp

# Build karein
make

# Convert training data to required format
python convert-llama-format.py training_data.json

# Fine-tune (requires GPU recommended)
./finetune --model-base llama3.2 --train-data training_data.jsonl
```

---

### Method 3: Few-Shot Learning with Modelfile

Aap Modelfile mein examples add kar sakte hain jo model ko specific patterns sikhayenge:

```bash
cat > Modelfile << 'EOF'
FROM llama3.2

SYSTEM """You are DevMind assistant."""

# Few-shot examples
TEMPLATE """{{ if .System }}System: {{ .System }}

{{ end }}{{ if .Prompt }}User: {{ .Prompt }}

Assistant: {{ .Response }}{{ end }}"""

# Example conversations
EXAMPLE """User: Python mein list kaise reverse karein?
Assistant: Aap `reversed()` function ya `[::-1]` slicing use kar sakte hain:
\`\`\`python
my_list = [1, 2, 3, 4, 5]
reversed_list = list(reversed(my_list))
# Ya
reversed_list = my_list[::-1]
\`\`\`
"""

PARAMETER temperature 0.7
PARAMETER num_predict 4096
EOF

ollama create devmind-examples -f Modelfile
```

---

## Advanced Training

### Custom Model with Specific Domain Knowledge

Agar aap chahte hain ki model specific domain (jaise medical, legal, etc.) mein expert ho:

```bash
cat > Modelfile << 'EOF'
FROM llama3.2

SYSTEM """You are an expert software development assistant with deep knowledge of:
- Full-stack web development (React, Node.js, Python, etc.)
- Database design and optimization
- DevOps and cloud deployment
- Code best practices and design patterns
- Debugging and troubleshooting

You provide clear, concise, and practical solutions."""

# More creative for code generation
PARAMETER temperature 0.8

# Longer responses
PARAMETER num_predict 8192

# Better context understanding
PARAMETER num_ctx 8192
EOF

ollama create devmind-expert -f Modelfile
```

### Multi-turn Conversation Training

```bash
cat > Modelfile << 'EOF'
FROM llama3.2

SYSTEM """You maintain context across conversations and remember previous messages."""

# Better for conversations
PARAMETER repeat_penalty 1.1
PARAMETER top_k 40
EOF

ollama create devmind-conversational -f Modelfile
```

---

## DevMind mein Use Karna

### Step 1: Ollama Server Start Karna

```bash
# Terminal mein
ollama serve

# Ya background mein
nohup ollama serve > /dev/null 2>&1 &
```

### Step 2: Model Verify Karna

```bash
# Check karein ki model available hai
ollama list

# Test karein
ollama run devmind-custom "Test message"
```

### Step 3: DevMind Configuration

`.env` file mein (optional, kyunki default local Ollama use hoga):

```bash
# backend/.env
USE_LOCAL_OLLAMA=true
OLLAMA_LOCAL_URL=http://localhost:11434
AI_MODEL=devmind-custom  # Ya jo bhi aapka model name ho
```

### Step 4: Backend Restart Karna

```bash
cd backend
./restart-backend.sh
```

### Step 5: Frontend se Test Karna

1. DevMind app open karein
2. AI Chat tab mein jayein
3. Message type karein
4. Response aapke custom model se aayega!

---

## Troubleshooting

### Problem: "Cannot connect to Ollama"

**Solution:**
```bash
# Check karein Ollama running hai
ps aux | grep ollama

# Start karein agar nahi hai
ollama serve

# Port check karein
netstat -tulpn | grep 11434
```

### Problem: "Model not found"

**Solution:**
```bash
# Available models list karein
ollama list

# Model pull karein agar missing hai
ollama pull llama3.2
```

### Problem: "Out of memory"

**Solution:**
- Smaller model use karein (phi, gemma:2b)
- Ya system RAM increase karein
- Model size check karein: `ollama show llama3.2`

### Problem: "Slow responses"

**Solution:**

#### 1. Code Already Optimized! ✅
DevMind code mein ab automatically optimizations apply ho rahi hain:
- `num_predict` reduced to 1024 (pehle 4096 tha)
- Timeout added (120 seconds)
- Context window optimized (2048)

#### 2. Environment Variables se Customize Karein

`.env` file mein add karein:

```bash
# Faster responses ke liye
OLLAMA_NUM_PREDICT=512        # Even faster (default: 1024)
OLLAMA_TIMEOUT=60000          # 60 seconds timeout (default: 120000)
OLLAMA_TEMPERATURE=0.7        # Creativity level

# Model selection
AI_MODEL=phi                  # Very fast small model
# Ya
AI_MODEL=gemma:2b             # Google's fast model
```

#### 3. Smaller Model Use Karein

```bash
# Fastest models (2-4GB RAM, very quick responses)
ollama pull phi               # Recommended for speed!
ollama pull gemma:2b          # Also very fast
ollama pull qwen:1.5b         # Small and fast

# Medium speed (4-8GB RAM)
ollama pull llama3.2:1b       # Llama 3.2 1B variant
ollama pull mistral:7b        # Mistral 7B

# .env mein set karein
AI_MODEL=phi
```

#### 4. GPU Acceleration Enable Karein

```bash
# Check GPU available hai
nvidia-smi

# Ollama automatically GPU use karega agar available hai
# Agar nahi hai, toh CPU par chalega (thoda slow)
```

#### 5. System Resources Optimize Karein

```bash
# Check RAM usage
free -h

# Check CPU usage
top

# Background processes close karein jo unnecessary hain
# More RAM = faster model loading
```

#### 6. Model Pre-load Karein (Keep in Memory)

```bash
# Model ko memory mein keep karein
ollama run phi "hello"  # Pehle ek baar run karein
# Ab model memory mein loaded rahega, faster responses
```

#### 7. Quick Performance Test

```bash
# Test response time
time ollama run phi "Hello, kaise ho?"

# Agar slow hai, toh smaller model try karein
time ollama run gemma:2b "Hello"
```

#### 8. DevMind Configuration

`backend/.env` file mein:

```bash
# Fastest settings
USE_LOCAL_OLLAMA=true
AI_MODEL=phi                  # Fastest model
OLLAMA_NUM_PREDICT=512        # Shorter responses = faster
OLLAMA_TIMEOUT=60000          # 60 seconds max wait
OLLAMA_TEMPERATURE=0.7
```

**Expected Results:**
- **Before:** 30-60 seconds per response
- **After (optimized):** 5-15 seconds per response
- **With phi/gemma:2b:** 2-8 seconds per response

---

## Best Practices

1. **Start Small:** Pehle small model (phi, gemma:2b) se start karein
2. **Test Regularly:** Har change ke baad model test karein
3. **Backup Models:** Important models ko backup rakhein
4. **Monitor Resources:** RAM/GPU usage monitor karein
5. **Iterate:** System prompt aur parameters ko gradually improve karein

---

## Useful Commands

```bash
# Model list
ollama list

# Model info
ollama show devmind-custom

# Model delete
ollama rm devmind-custom

# Model copy
ollama cp llama3.2 devmind-backup

# Model push to hub (optional)
ollama push devmind-custom

# Server status
curl http://localhost:11434/api/tags
```

---

## Resources

- **Ollama Official Docs:** https://ollama.com/docs
- **Model Library:** https://ollama.com/library
- **Modelfile Reference:** https://github.com/ollama/ollama/blob/main/docs/modelfile.md
- **Community Models:** https://ollama.com/library?q=

---

## Hindi/Hinglish Support Setup

### Problem: Model Hindi/Hinglish ko properly understand nahi kar raha

**Example:**
- User: "bol be"
- Model: "bye" samajh leta hai (galat!)
- Expected: "Haan bol raha hoon bhai" (sahi!)

### Solution: Hindi-Support Model Create Karna

#### Quick Setup (Recommended):

```bash
# Script run karein
./setup-hindi-support.sh
```

Yeh script automatically:
1. Best Hindi model install karega (qwen recommended)
2. Custom model banayega with Hindi instructions
3. Configuration update karega

#### Manual Setup:

**Step 1: Hindi-Support Model Install Karein**

```bash
# Best for Hindi (Recommended)
ollama pull qwen              # Alibaba's model - excellent Hindi support

# Alternative (Good Hindi support)
ollama pull mistral           # Fast and multilingual
```

**Step 2: Custom Model with Hindi Instructions**

```bash
cat > Modelfile << 'EOF'
FROM qwen

SYSTEM """You are DevMind, a helpful AI assistant. You are fluent in English, Hindi, and Hinglish.

IMPORTANT: When users write in Hindi/Hinglish, respond in the SAME language.

Examples:
- "bol be" = "speak/talk" (NOT "bye")
- "kaise ho" = "how are you"
- "bhai" = "brother/friend"
- "yaar" = "friend/buddy"

Match user's language and tone. Be natural and conversational."""

PARAMETER temperature 0.7
PARAMETER num_predict 2048
EOF

ollama create devmind-hindi -f Modelfile
```

**Step 3: DevMind mein Use Karein**

`.env` file mein:
```bash
AI_MODEL=devmind-hindi
```

**Step 4: Test Karein**

```bash
ollama run devmind-hindi "bol be"
# Expected: "Haan bol raha hoon bhai" ya similar Hindi response
```

### Best Models for Hindi:

1. **qwen** ⭐ (BEST) - Excellent Hindi/Hinglish support
2. **mistral** - Good multilingual support
3. **llama3.2** - Basic Hindi (works but not as good)

### System Prompt Update (Alternative Method):

Agar custom model nahi banana chahte, toh `.env` mein:

```bash
SYSTEM_PROMPT="You are a helpful AI assistant. You can communicate in English, Hindi, and Hinglish. When users write in Hindi/Hinglish, respond in the same language naturally. Understand context - 'bol be' means 'speak', not 'bye'."
```

**Note:** System prompt se bhi kaam chalega, lekin custom model zyada better results dega.

---

## Summary

1. ✅ Ollama install karein (free)
2. ✅ Base model pull karein (free)
3. ✅ Modelfile se custom model banayein (free)
4. ✅ Hindi support add karein (free)
5. ✅ DevMind mein use karein (free)
6. ✅ Koi API key ki zaroorat nahi!

**Ab aap apna custom model train kar sakte hain aur use kar sakte hain bilkul free!** 🎉

**Hindi support ke liye:** `./setup-hindi-support.sh` run karein!

