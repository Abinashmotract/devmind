import { BaseProvider } from '../BaseProvider.js'

export class OpenAIProvider extends BaseProvider {
  constructor(config) {
    super(config)
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1'
  }

  async chat({ model, messages, systemPrompt, options = {} }) {
    // Use gpt-4o as default if available, fallback to gpt-3.5-turbo
    const defaultModel = model || 'gpt-4o'
    
    const requestBody = {
      model: defaultModel,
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
      let errorMessage = error.error?.message || `OpenAI API error: ${response.status}`
      
      // Better error messages for common issues
      if (errorMessage.includes('does not exist') || errorMessage.includes('not have access')) {
        errorMessage = `Model "${defaultModel}" is not available or you don't have access. Try using "gpt-4o", "gpt-4o-mini", or "gpt-3.5-turbo" instead.`
      } else if (errorMessage.includes('Incorrect API key')) {
        errorMessage = 'Invalid API key. Please check your OpenAI API key in the Models tab.'
      } else if (errorMessage.includes('quota') || errorMessage.includes('billing')) {
        errorMessage = 'You have exceeded your OpenAI API quota or billing limit. Please check your OpenAI account billing and add credits. Visit: https://platform.openai.com/account/billing'
      }
      
      // Log the issue for debugging (don't expose full key)
      const keyPreview = this.apiKey ? `${this.apiKey.substring(0, 10)}...` : 'missing'
      console.error(`OpenAI API error for provider "${this.name}": ${errorMessage} (Model: ${defaultModel}, Key: ${keyPreview})`)
      
      throw new Error(errorMessage)
    }

    const data = await response.json()
    
    return {
      content: data.choices[0]?.message?.content || '',
      model: data.model,
      usage: data.usage,
      provider: 'openai'
    }
  }

  getModels() {
    // Updated model list with current OpenAI models (as of 2024)
    return [
      'gpt-4o',              // Latest GPT-4 Omni model
      'gpt-4o-mini',         // Smaller, faster GPT-4 Omni
      'gpt-4-turbo',         // GPT-4 Turbo (updated name)
      'gpt-4',               // Standard GPT-4
      'gpt-4-1106-preview',  // GPT-4 Turbo preview
      'gpt-3.5-turbo',       // GPT-3.5 Turbo
      'gpt-3.5-turbo-16k'    // GPT-3.5 Turbo with 16k context
    ]
  }

  validate() {
    return !!this.apiKey
  }
}

