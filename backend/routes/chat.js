import express from 'express';
import { body, validationResult } from 'express-validator';
import { chatWithAI } from '../services/aiService.js';

const router = express.Router();

// Validation middleware
const validateChatRequest = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be between 1 and 2000 characters'),
  body('conversationHistory')
    .optional()
    .isArray()
    .withMessage('Conversation history must be an array'),
  body('conversationHistory.*.role')
    .optional()
    .isIn(['user', 'assistant', 'system'])
    .withMessage('Invalid role in conversation history'),
  body('conversationHistory.*.content')
    .optional()
    .isString()
    .withMessage('Content must be a string')
];

// POST /api/ai/chat
router.post('/chat', validateChatRequest, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { message, conversationHistory = [] } = req.body;

    // Check if API key is configured
    if (!process.env.AI_API_KEY) {
      console.error('AI_API_KEY is not configured');
      return res.status(500).json({ 
        error: 'AI service is not configured. Please check server configuration.'
      });
    }

    // Call AI service
    const response = await chatWithAI(message, conversationHistory);

    res.json({
      success: true,
      response: response.content,
      role: 'assistant'
    });

  } catch (error) {
    console.error('Chat error:', error);
    
    // Handle specific error types
    if (error.message.includes('API key')) {
      return res.status(401).json({ 
        error: 'Invalid API key or authentication failed'
      });
    }
    
    if (error.message.includes('rate limit')) {
      return res.status(429).json({ 
        error: 'Rate limit exceeded. Please try again later.'
      });
    }

    res.status(500).json({ 
      error: 'Failed to process chat request',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
});

export { router as chatRouter };

