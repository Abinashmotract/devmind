# Hindi/Hinglish Support Guide

## Problem Kya Hai?

Aapne "bol be" type kiya, lekin model ne "bye" samajh liya aur English mein reply diya.  
ChatGPT ne sahi kiya: "Haan bol raha hoon bhai — seedha kaam ki baat."

**Issue:** Ollama models (especially llama3.2) Hindi/Hinglish ko properly understand nahi karte.

## Solution: 2 Options

### Option 1: Quick Fix (Recommended) ⚡

```bash
./setup-hindi-support.sh
```

Yeh script automatically:
- ✅ Best Hindi model install karega (qwen)
- ✅ Custom model banayega with Hindi instructions
- ✅ Configuration update karega
- ✅ Test karega

**Time:** 5-10 minutes (model download time)

### Option 2: Manual Setup

#### Step 1: Hindi Model Install Karein

```bash
# Best for Hindi (Recommended)
ollama pull qwen

# Ya alternative
ollama pull mistral
```

#### Step 2: Custom Model Create Karein

```bash
cat > Modelfile << 'EOF'
FROM qwen

SYSTEM """You are DevMind assistant. You are fluent in English, Hindi, and Hinglish.

IMPORTANT: When users write in Hindi/Hinglish, respond in SAME language.

Examples:
- "bol be" = "speak/talk" (NOT "bye")
- "kaise ho" = "how are you"  
- "bhai" = "brother/friend"
- "yaar" = "friend/buddy"

Match user's language naturally."""

PARAMETER temperature 0.7
PARAMETER num_predict 2048
EOF

ollama create devmind-hindi -f Modelfile
```

#### Step 3: Configuration Update

`backend/.env` file mein:
```bash
AI_MODEL=devmind-hindi
```

#### Step 4: Backend Restart

```bash
cd backend
./restart-backend.sh
```

## Best Models for Hindi

| Model | Hindi Support | Speed | Size |
|-------|--------------|-------|------|
| **qwen** ⭐ | Excellent | Fast | ~4GB |
| **mistral** | Good | Very Fast | ~4GB |
| llama3.2 | Basic | Medium | ~2GB |

**Recommendation:** `qwen` use karein - best Hindi support!

## Testing

```bash
# Test Hindi support
ollama run devmind-hindi "bol be"
# Expected: "Haan bol raha hoon bhai" ya similar

ollama run devmind-hindi "kaise ho"
# Expected: Hindi mein reply
```

## Kya Training Zaroori Hai?

**Short Answer: Nahi!** 

Training zaroori nahi hai. Bas:
1. ✅ Right model use karein (qwen/mistral)
2. ✅ System prompt mein Hindi instructions add karein
3. ✅ Custom model create karein with Hindi support

Yeh kaafi hai! Model already Hindi/Hinglish understand kar sakta hai, bas usko instructions chahiye.

## Advanced: Fine-tuning (Optional)

Agar aap chahte hain ki model specific Hindi patterns better sikh jaye, toh:

1. Training data prepare karein (Hindi conversations)
2. llama.cpp use karein for fine-tuning
3. Fine-tuned model import karein Ollama mein

**But yeh optional hai!** Basic setup se hi kaam chal jayega.

## Troubleshooting

### Problem: Abhi bhi English mein reply aa raha hai

**Solution:**
1. Check model: `ollama list` - `devmind-hindi` hona chahiye
2. Check .env: `AI_MODEL=devmind-hindi`
3. Backend restart karein
4. Qwen model use karein (best Hindi support)

### Problem: Model slow hai

**Solution:**
- `mistral` use karein (faster than qwen)
- Ya `qwen:1.5b` (smaller, faster version)

### Problem: Model install nahi ho raha

**Solution:**
```bash
# Check internet
ping ollama.com

# Check Ollama running
curl http://localhost:11434/api/tags

# Retry
ollama pull qwen
```

## Quick Commands

```bash
# Install Hindi model
ollama pull qwen

# Create custom model
./setup-hindi-support.sh

# Test
ollama run devmind-hindi "bol be"

# Check models
ollama list

# Delete old model (if needed)
ollama rm old-model-name
```

## Summary

✅ **Training zaroori nahi** - Right model + instructions kaafi hai  
✅ **qwen model best hai** Hindi ke liye  
✅ **Custom model banayein** with Hindi instructions  
✅ **5-10 minutes mein setup** ho jayega  

**Ab aapka model "bol be" ko sahi samajhega!** 🎉

