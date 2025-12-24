# Using Custom Ollama Models in DevMind

## DevMind Custom Model: abinash0870/DevMind

DevMind now supports custom Ollama models, including the `abinash0870/DevMind` model.

## Setup Instructions

### 1. Pull and Create the Custom Model

```bash
# Pull the base model
ollama pull llama3.2

# Create Modelfile
echo "FROM llama3.2" >> Modelfile
echo "SYSTEM You are a friendly assistant." >> Modelfile

# Create the custom model
ollama create -f Modelfile abinash0870/DevMind

# Push to Ollama Hub (optional)
ollama push abinash0870/DevMind
```

### 2. Alternative: Copy Existing Model

```bash
# Copy an existing model
ollama cp llama3.2 abinash0870/DevMind

# Push to Ollama Hub (optional)
ollama push abinash0870/DevMind
```

### 3. Use in DevMind

1. **Local Usage:**
   - Go to Models tab
   - Add a new provider
   - Select "Local LLM (Ollama)"
   - Base URL: `http://localhost:11434`
   - The model `abinash0870/DevMind` will be available in the model dropdown

2. **Ollama Cloud Usage:**
   - Add your Ollama Cloud API key in `.env`:
     ```
     OLLAMA_API_KEY=your_api_key_here
     OLLAMA_BASE_URL=https://api.ollama.com/v1
     ```
   - The model will be available through Ollama Cloud

## Available Models

The following models are pre-configured in DevMind:

- `llama2`
- `llama3`
- `llama3.2`
- `mistral`
- `codellama`
- `phi`
- `neural-chat`
- `starling-lm`
- `abinash0870/DevMind` (Custom DevMind model)
- `qwen`
- `gemma`
- `mixtral`

## Model Information

- **Model Name:** abinash0870/DevMind
- **Base Model:** llama3.2
- **Ollama Hub:** https://ollama.com/abinash0870/DevMind
- **System Prompt:** "You are a friendly assistant."

## Troubleshooting

1. **Model not found:**
   - Ensure Ollama is running: `ollama serve`
   - Verify model exists: `ollama list`
   - Pull the model if missing: `ollama pull abinash0870/DevMind`

2. **Connection errors:**
   - Check Ollama is running on `http://localhost:11434`
   - Verify firewall settings
   - Check network connectivity

3. **Model loading issues:**
   - Ensure sufficient RAM/VRAM
   - Check disk space
   - Verify model file integrity

