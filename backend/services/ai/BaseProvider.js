/**
 * Base AI Provider Class
 * All AI providers must extend this class
 */
export class BaseProvider {
  constructor(config) {
    this.config = config
    this.name = config.name || 'Unknown'
    this.apiKey = config.apiKey
    this.baseUrl = config.baseUrl
  }

  /**
   * Send a chat completion request
   * @param {Object} params - Request parameters
   * @param {string} params.model - Model identifier
   * @param {Array} params.messages - Conversation messages
   * @param {string} params.systemPrompt - System prompt
   * @param {Object} params.options - Additional options (temperature, max_tokens, etc.)
   * @returns {Promise<Object>} Response with content, model, usage
   */
  async chat(params) {
    throw new Error('chat() method must be implemented by provider')
  }

  /**
   * Validate provider configuration
   * @returns {boolean}
   */
  validate() {
    return true
  }

  /**
   * Get available models for this provider
   * @returns {Array<string>}
   */
  getModels() {
    return []
  }
}

