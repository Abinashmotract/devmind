import { BaseProvider } from '../BaseProvider.js'

/**
 * Hugging Face Inference API Provider
 * Supports Hugging Face's Inference API for various models
 */
export class HuggingFaceProvider extends BaseProvider {
  constructor(config) {
    super(config)
    this.baseUrl = config.baseUrl || 'https://api-inference.huggingface.co'
    this.model = config.defaultModel || 'meta-llama/Llama-2-7b-chat-hf'
  }

  async chat({ model, messages, systemPrompt, options = {} }) {
    const modelToUse = model || this.model
    
    // Convert messages to Hugging Face format
    // Hugging Face expects a single prompt string
    let prompt = ''
    
    if (systemPrompt) {
      prompt += `System: ${systemPrompt}\n\n`
    }
    
    // Format conversation history
    messages.forEach(msg => {
      if (msg.role === 'user') {
        prompt += `User: ${msg.content}\n\n`
      } else if (msg.role === 'assistant') {
        prompt += `Assistant: ${msg.content}\n\n`
      }
    })
    
    prompt += 'Assistant:'

    const requestBody = {
      inputs: prompt,
      parameters: {
        max_new_tokens: options.max_tokens || 512,
        temperature: options.temperature || 0.7,
        top_p: options.top_p || 0.95,
        return_full_text: false,
        ...options
      },
      options: {
        wait_for_model: true
      }
    }

    try {
      const response = await fetch(`${this.baseUrl}/models/${modelToUse}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        console.error(`Hugging Face API Error (${response.status}):`, error)
        
        if (response.status === 503) {
          throw new Error('Model is currently loading. Please try again in a few moments.')
        }
        
        throw new Error(error.error || `Hugging Face API error: ${response.status}`)
      }

      const data = await response.json()
      
      // Hugging Face returns an array of generated text
      let content = ''
      if (Array.isArray(data)) {
        content = data[0]?.generated_text || data[0]?.text || ''
      } else if (data.generated_text) {
        content = data.generated_text
      } else if (data[0]?.generated_text) {
        content = data[0].generated_text
      } else {
        content = JSON.stringify(data)
      }

      // Clean up the response (remove the prompt if included)
      if (content.includes('Assistant:')) {
        content = content.split('Assistant:').pop().trim()
      }

      return {
        content: content.trim(),
        model: modelToUse,
        usage: {
          prompt_tokens: 0, // Hugging Face doesn't provide token counts in free tier
          completion_tokens: 0,
          total_tokens: 0
        },
        provider: 'huggingface'
      }
    } catch (error) {
      console.error('Hugging Face chat error:', error)
      throw error
    }
  }

  getModels() {
    // Popular Hugging Face models
    return [
      'meta-llama/Llama-2-7b-chat-hf',
      'meta-llama/Llama-2-13b-chat-hf',
      'mistralai/Mistral-7B-Instruct-v0.1',
      'microsoft/DialoGPT-large',
      'google/flan-t5-large',
      'tiiuae/falcon-7b-instruct',
      'HuggingFaceH4/zephyr-7b-beta',
      'NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO'
    ]
  }

  validate() {
    return !!this.apiKey
  }
}

