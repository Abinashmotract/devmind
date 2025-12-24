import { BaseProvider } from '../BaseProvider.js'

export class OllamaCloudProvider extends BaseProvider {
  constructor(config) {
    super(config)
    this.baseUrl = config.baseUrl || 'https://api.ollama.com/v1'
  }

  async chat({ model, messages, systemPrompt, options = {} }) {
    const requestBody = {
      model: model || 'llama2',
      messages: systemPrompt 
        ? [{ role: 'system', content: systemPrompt }, ...messages]
        : messages,
      stream: false,
      ...options
    }

    const headers = {
      'Content-Type': 'application/json'
    }

    // Ollama Cloud uses Bearer token authentication
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const error = await response.text().catch(() => 'Unknown error')
      throw new Error(`Ollama Cloud error: ${response.status} - ${error}`)
    }

    const data = await response.json()
    
    return {
      content: data.choices?.[0]?.message?.content || data.content || '',
      model: data.model || model,
      usage: data.usage || null,
      provider: 'ollama-cloud'
    }
  }

  getModels() {
    // Common Ollama models
    return [
      'llama2',
      'llama2:13b',
      'llama2:70b',
      'mistral',
      'codellama',
      'phi',
      'neural-chat',
      'starling-lm',
      'llama3'
    ]
  }

  validate() {
    // Ollama Cloud requires API key
    return !!this.apiKey
  }
}

