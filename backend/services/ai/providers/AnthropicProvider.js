import { BaseProvider } from '../BaseProvider.js'

export class AnthropicProvider extends BaseProvider {
  constructor(config) {
    super(config)
    this.baseUrl = config.baseUrl || 'https://api.anthropic.com/v1'
  }

  async chat({ model, messages, systemPrompt, options = {} }) {
    const requestBody = {
      model: model || 'claude-3-5-sonnet-20241022',
      max_tokens: options.max_tokens || 4096,
      system: systemPrompt || 'You are a helpful AI assistant.',
      messages: messages
    }

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.error?.message || `Anthropic API error: ${response.status}`)
    }

    const data = await response.json()
    
    // Extract text content from Anthropic's content array
    const content = Array.isArray(data.content)
      ? data.content
          .filter(block => block.type === 'text')
          .map(block => block.text)
          .join('')
      : ''

    return {
      content,
      model: data.model,
      usage: data.usage,
      provider: 'anthropic'
    }
  }

  getModels() {
    return [
      'claude-3-5-sonnet-20241022',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307'
    ]
  }

  validate() {
    return !!this.apiKey
  }
}

