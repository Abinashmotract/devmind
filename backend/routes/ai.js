import express from 'express'
import { body, validationResult } from 'express-validator'

const router = express.Router()

// Validation middleware
const validateChatRequest = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 1, max: 10000 })
    .withMessage('Message must be between 1 and 10000 characters'),
  body('conversationHistory')
    .optional()
    .isArray()
    .withMessage('Conversation history must be an array')
]

// POST /api/ai/chat - Simple chat without provider selection
router.post('/chat', validateChatRequest, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const { message, conversationHistory = [] } = req.body

    // Import aiService for simple chat
    const { chatWithAI } = await import('../services/aiService.js')

    // Build messages array
    const messages = [
      ...conversationHistory,
      { role: 'user', content: message }
    ]

    const result = await chatWithAI(message, conversationHistory)

    res.json({
      success: true,
      response: result.content,
      model: result.model || 'default'
    })

  } catch (error) {
    console.error('Chat error:', error)
    console.error('Error stack:', error.stack)
    
    // Check for API key errors
    if (error.message.includes('API key') || error.message.includes('not configured')) {
      return res.status(401).json({ 
        error: 'Failed to process chat request',
        message: 'AI API key is not configured. Please set AI_API_KEY environment variable.'
      })
    }
    
    // Check for network errors
    if (error.message.includes('Network error') || error.message.includes('Could not reach')) {
      return res.status(503).json({ 
        error: 'Failed to process chat request',
        message: error.message || 'Cannot connect to AI service. Please check your network connection.'
      })
    }

    // Always show error in development, or if NODE_ENV is not production
    const isDevelopment = !process.env.NODE_ENV || process.env.NODE_ENV === 'development'
    res.status(500).json({ 
      error: 'Failed to process chat request',
      message: isDevelopment ? (error.message || 'An error occurred') : 'An error occurred',
      ...(isDevelopment && { details: error.stack })
    })
  }
})


export { router as aiRouter }

