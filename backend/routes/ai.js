import express from 'express'
import { body, validationResult } from 'express-validator'
import { aiOrchestrator } from '../services/ai/AIOrchestrator.js'

const router = express.Router()

// Validation middleware
const validateChatRequest = [
  body('providerId')
    .notEmpty()
    .withMessage('Provider ID is required'),
  body('model')
    .optional()
    .isString(),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 1, max: 10000 })
    .withMessage('Message must be between 1 and 10000 characters'),
  body('conversationHistory')
    .optional()
    .isArray()
    .withMessage('Conversation history must be an array'),
  body('systemPrompt')
    .optional()
    .isString()
    .isLength({ max: 5000 })
    .withMessage('System prompt must be less than 5000 characters'),
  body('options')
    .optional()
    .isObject()
]

// POST /api/ai/chat - Single provider chat
router.post('/chat', validateChatRequest, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const { providerId, model, message, conversationHistory = [], systemPrompt, options = {} } = req.body

    // Build messages array
    const messages = [
      ...conversationHistory,
      { role: 'user', content: message }
    ]

    const result = await aiOrchestrator.chat({
      providerId,
      model,
      messages,
      systemPrompt,
      options
    })

    res.json({
      success: true,
      ...result
    })

  } catch (error) {
    console.error('Chat error:', error)
    
    // Check for API key errors
    if (error.message.includes('API key') || error.message.includes('Incorrect API key') || error.message.includes('Invalid API key')) {
      return res.status(401).json({ 
        error: 'Failed to process chat request',
        message: 'Invalid or incorrect API key. Please update your provider API key in the Models tab. Make sure you are using a valid API key from the provider\'s website.'
      })
    }
    
    // Check for model access errors
    if (error.message.includes('does not exist') || error.message.includes('not have access') || error.message.includes('not available')) {
      return res.status(400).json({ 
        error: 'Failed to process chat request',
        message: error.message || 'The selected model is not available. Please try a different model like "gpt-4o", "gpt-4o-mini", or "gpt-3.5-turbo".'
      })
    }
    
    // Check for quota/billing errors
    if (error.message.includes('quota') || error.message.includes('billing') || error.message.includes('exceeded')) {
      return res.status(402).json({ 
        error: 'Failed to process chat request',
        message: error.message || 'You have exceeded your API quota or billing limit. Please check your account billing and add credits.'
      })
    }
    
    if (error.message.includes('not found') || error.message.includes('Provider not found')) {
      return res.status(404).json({ 
        error: 'Failed to process chat request',
        message: error.message || 'Provider not found. Please configure a provider first.'
      })
    }

    res.status(500).json({ 
      error: 'Failed to process chat request',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    })
  }
})

// POST /api/ai/chat/multiple - Multiple providers comparison
router.post('/chat/multiple', [
  body('providerIds')
    .isArray({ min: 1 })
    .withMessage('Provider IDs array is required'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required'),
  ...validateChatRequest.slice(2) // Reuse other validations
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const { providerIds, model, message, conversationHistory = [], systemPrompt, options = {} } = req.body

    const messages = [
      ...conversationHistory,
      { role: 'user', content: message }
    ]

    const results = await aiOrchestrator.chatMultiple({
      providerIds,
      model,
      messages,
      systemPrompt,
      options
    })

    res.json({
      success: true,
      results
    })

  } catch (error) {
    console.error('Multiple chat error:', error)
    res.status(500).json({ 
      error: 'Failed to process chat requests',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    })
  }
})

// GET /api/ai/providers - List all providers
router.get('/providers', (req, res) => {
  try {
    const providers = aiOrchestrator.getProviders()
    res.json({
      success: true,
      providers
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to get providers',
      message: error.message
    })
  }
})

// POST /api/ai/providers - Register custom provider
router.post('/providers', [
        body('type')
          .isIn(['openai', 'anthropic', 'deepseek', 'local', 'ollama-cloud', 'huggingface'])
          .withMessage('Invalid provider type'),
  body('name')
    .notEmpty()
    .withMessage('Provider name is required'),
  body('baseUrl')
    .notEmpty()
    .withMessage('Base URL is required'),
  body('apiKey')
    .optional()
    .isString()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const providerId = aiOrchestrator.registerCustomProvider(req.body)

    res.json({
      success: true,
      providerId,
      message: 'Provider registered successfully'
    })

  } catch (error) {
    console.error('Provider registration error:', error)
    res.status(400).json({ 
      error: 'Failed to register provider',
      message: error.message || 'Invalid provider configuration. Please check your API key and settings.'
    })
  }
})

// DELETE /api/ai/providers/:id - Remove a custom provider
router.delete('/providers/:id', (req, res) => {
  try {
    const { id } = req.params
    
    // Don't allow deletion of default providers (from env)
    const defaultProviders = ['openai', 'anthropic', 'deepseek', 'ollama-cloud']
    if (defaultProviders.includes(id)) {
      return res.status(400).json({ 
        error: 'Cannot delete default provider. Update .env file and restart server.'
      })
    }

    // Note: This would require adding a removeProvider method to AIOrchestrator
    // For now, just return success (providers are in-memory, restart clears them)
    res.json({
      success: true,
      message: 'Provider will be removed on server restart. Custom providers are stored in memory.'
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to remove provider',
      message: error.message
    })
  }
})

export { router as aiRouter }

