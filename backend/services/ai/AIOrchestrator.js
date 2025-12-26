/**
 * AI Orchestrator - Unified interface for all AI providers
 * Implements adapter pattern for easy provider management
 */
import { OpenAIProvider } from './providers/OpenAIProvider.js'
import { AnthropicProvider } from './providers/AnthropicProvider.js'
import { DeepSeekProvider } from './providers/DeepSeekProvider.js'
import { LocalLLMProvider } from './providers/LocalLLMProvider.js'
import { OllamaCloudProvider } from './providers/OllamaCloudProvider.js'
import { HuggingFaceProvider } from './providers/HuggingFaceProvider.js'

export class AIOrchestrator {
  constructor() {
    this.providers = new Map()
    this.initializeDefaultProviders()
  }

  /**
   * Initialize default providers from environment variables
   */
  initializeDefaultProviders() {
    console.log('🔧 Initializing AI providers...')
    
    // OpenAI
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== '1234' && process.env.OPENAI_API_KEY.length > 10) {
      console.log('  📝 Loading OpenAI provider (Key: %s)', process.env.OPENAI_API_KEY.substring(0, 10) + '...')
      this.registerProvider('openai', new OpenAIProvider({
        name: 'OpenAI',
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: process.env.OPENAI_BASE_URL
      }))
    } else if (process.env.OPENAI_API_KEY) {
      console.warn('  ⚠️  OpenAI API key found but appears invalid (too short or placeholder)')
    }

    // Anthropic
    if (process.env.ANTHROPIC_API_KEY) {
      this.registerProvider('anthropic', new AnthropicProvider({
        name: 'Anthropic Claude',
        apiKey: process.env.ANTHROPIC_API_KEY,
        baseUrl: process.env.ANTHROPIC_BASE_URL
      }))
    }

    // DeepSeek
    if (process.env.DEEPSEEK_API_KEY) {
      this.registerProvider('deepseek', new DeepSeekProvider({
        name: 'DeepSeek',
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseUrl: process.env.DEEPSEEK_BASE_URL
      }))
    }

    // Ollama Cloud
    if (process.env.OLLAMA_API_KEY) {
      this.registerProvider('ollama-cloud', new OllamaCloudProvider({
        name: 'Ollama Cloud',
        apiKey: process.env.OLLAMA_API_KEY,
        baseUrl: process.env.OLLAMA_BASE_URL || 'https://api.ollama.com/v1'
      }))
    }

    // Hugging Face
    if (process.env.HUGGINGFACE_API_KEY && process.env.HUGGINGFACE_API_KEY !== '1234' && process.env.HUGGINGFACE_API_KEY.length > 10) {
      console.log('  📝 Loading Hugging Face provider (Key: %s)', process.env.HUGGINGFACE_API_KEY.substring(0, 10) + '...')
      this.registerProvider('huggingface', new HuggingFaceProvider({
        name: 'Hugging Face',
        apiKey: process.env.HUGGINGFACE_API_KEY,
        baseUrl: process.env.HUGGINGFACE_BASE_URL,
        defaultModel: process.env.HUGGINGFACE_DEFAULT_MODEL || 'meta-llama/Llama-2-7b-chat-hf'
      }))
    }

    // Local LLM (Ollama) - Free, no API key required
    // Always try to initialize local provider (works without API key)
    const localOllamaUrl = process.env.OLLAMA_LOCAL_URL || 'http://localhost:11434'
    console.log('  🏠 Attempting to load Local LLM provider (Ollama) at:', localOllamaUrl)
    this.registerProvider('local-ollama', new LocalLLMProvider({
      name: 'Local Ollama (Free)',
      apiKey: null, // No API key needed for local Ollama
      baseUrl: localOllamaUrl
    }))
    
    console.log('✅ AI providers initialized.')
  }

  /**
   * Register a new provider
   * @param {string} id - Provider identifier
   * @param {BaseProvider} provider - Provider instance
   */
  registerProvider(id, provider) {
    if (!provider.validate()) {
      console.warn(`⚠️  Provider "${id}" failed validation. Skipping registration.`)
      // Don't throw error, just skip invalid providers
      return false
    }
    
    // Check for placeholder/invalid API keys
    if (provider.apiKey && (provider.apiKey === '1234' || provider.apiKey.length < 10)) {
      console.warn(`⚠️  Provider "${id}" has invalid API key. Skipping registration.`)
      return false
    }
    
    this.providers.set(id, provider)
    console.log(`✅ Registered provider: ${id} (${provider.name})`)
    return true
  }

  /**
   * Remove a provider
   * @param {string} id - Provider identifier
   */
  removeProvider(id) {
    if (this.providers.has(id)) {
      this.providers.delete(id)
      console.log(`🗑️  Removed provider: ${id}`)
      return true
    }
    return false
  }


  /**
   * Get provider by ID
   * @param {string} providerId - Provider identifier
   * @returns {BaseProvider}
   */
  getProvider(providerId) {
    const provider = this.providers.get(providerId)
    if (!provider) {
      throw new Error(`Provider not found: ${providerId}`)
    }
    return provider
  }

  /**
   * Get all registered providers
   * @returns {Array<Object>}
   */
  getProviders() {
    return Array.from(this.providers.entries()).map(([id, provider]) => ({
      id,
      name: provider.name,
      models: provider.getModels(),
      type: provider.constructor.name.replace('Provider', '').toLowerCase()
    }))
  }

  /**
   * Send chat request to specified provider
   * @param {Object} params - Request parameters
   * @param {string} params.providerId - Provider identifier
   * @param {string} params.model - Model identifier
   * @param {Array} params.messages - Conversation messages
   * @param {string} params.systemPrompt - System prompt
   * @param {Object} params.options - Additional options
   * @returns {Promise<Object>}
   */
  async chat({ providerId, model, messages, systemPrompt, options = {} }) {
    const provider = this.getProvider(providerId)
    return await provider.chat({ model, messages, systemPrompt, options })
  }

  /**
   * Send chat request to multiple providers (for comparison)
   * @param {Object} params - Request parameters
   * @param {Array<string>} params.providerIds - Provider identifiers
   * @param {string} params.model - Model identifier (optional, uses provider default)
   * @param {Array} params.messages - Conversation messages
   * @param {string} params.systemPrompt - System prompt
   * @param {Object} params.options - Additional options
   * @returns {Promise<Array<Object>>}
   */
  async chatMultiple({ providerIds, model, messages, systemPrompt, options = {} }) {
    const promises = providerIds.map(async (providerId) => {
      try {
        const result = await this.chat({ providerId, model, messages, systemPrompt, options })
        return {
          providerId,
          success: true,
          ...result
        }
      } catch (error) {
        return {
          providerId,
          success: false,
          error: error.message,
          content: null
        }
      }
    })

    return Promise.all(promises)
  }
}

// Singleton instance
export const aiOrchestrator = new AIOrchestrator()

