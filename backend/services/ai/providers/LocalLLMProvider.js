import { BaseProvider } from '../BaseProvider.js'

export class LocalLLMProvider extends BaseProvider {
  constructor(config) {
    super(config)
    // For local LLMs, baseUrl is required (e.g., http://localhost:11434 for Ollama)
    this.baseUrl = config.baseUrl || 'http://localhost:11434'
  }

  async chat({ model, messages, systemPrompt, options = {} }) {
    // Local LLMs typically use OpenAI-compatible API format
    // Supports Ollama, LM Studio, etc.
    
    // Performance optimizations for faster responses
    const defaultOptions = {
      stream: false,
      options: {
        temperature: parseFloat(process.env.OLLAMA_TEMPERATURE || '0.7'),
        num_predict: parseInt(process.env.OLLAMA_NUM_PREDICT || '1024'), // Reduced for speed
        num_ctx: 2048, // Reduced context window
        top_p: 0.9,
        top_k: 40,
        repeat_penalty: 1.1
      }
    }
    
    const requestBody = {
      model: model || 'llama2',
      messages: systemPrompt 
        ? [{ role: 'system', content: systemPrompt }, ...messages]
        : messages,
      ...defaultOptions,
      ...options
    }

    const timeout = parseInt(process.env.OLLAMA_TIMEOUT || '120000'); // 120 seconds
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` })
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      })

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.text().catch(() => 'Unknown error')
        throw new Error(`Local LLM error: ${response.status} - ${error}`)
      }

      const data = await response.json()
      
      return {
        content: data.choices?.[0]?.message?.content || data.content || '',
        model: data.model || model,
        usage: data.usage || null,
        provider: 'local'
      }
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error(
          `Request timed out after ${timeout / 1000} seconds. ` +
          `Try using a smaller model or reducing OLLAMA_NUM_PREDICT.`
        );
      }
      throw error;
    }
  }

  getModels() {
    // Return common local model names including custom Ollama models
    return [
      'llama2',
      'llama3',
      'llama3.2',
      'mistral',
      'codellama',
      'phi',
      'neural-chat',
      'starling-lm',
      'abinash0870/DevMind', // Custom DevMind model from Ollama
      'qwen',
      'gemma',
      'mixtral'
    ]
  }

  validate() {
    // Local LLMs don't always need API keys
    return !!this.baseUrl
  }
}

