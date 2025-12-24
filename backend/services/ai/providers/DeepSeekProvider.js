import { BaseProvider } from '../BaseProvider.js'

export class DeepSeekProvider extends BaseProvider {
  constructor(config) {
    super(config)
    this.baseUrl = config.baseUrl || 'https://api.deepseek.com/v1'
  }

  async chat({ model, messages, systemPrompt, options = {} }) {
    const requestBody = {
      model: model || 'deepseek-chat',
      messages: systemPrompt 
        ? [{ role: 'system', content: systemPrompt }, ...messages]
        : messages,
      max_tokens: options.max_tokens || 4096,
      temperature: options.temperature || 0.7,
      ...options
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.error?.message || `DeepSeek API error: ${response.status}`)
    }

    const data = await response.json()
    
    return {
      content: data.choices[0]?.message?.content || '',
      model: data.model,
      usage: data.usage,
      provider: 'deepseek'
    }
  }

  getModels() {
    return [
      'deepseek-chat',
      'deepseek-coder'
    ]
  }

  validate() {
    return !!this.apiKey
  }
}

