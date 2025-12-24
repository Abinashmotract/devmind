/**
 * AI Service - Handles communication with AI API
 * Supports OpenAI, Anthropic Claude, OpenRouter, and other compatible APIs
 */

const AI_API_URL = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
const AI_MODEL = process.env.AI_MODEL || 'auto';
const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT || 'You are a helpful AI assistant for developers.';

/**
 * Builds the messages array for the AI API
 * @param {string} userMessage - The current user message
 * @param {Array} conversationHistory - Previous messages in the conversation
 * @param {boolean} includeSystemInMessages - Whether to include system message in messages array (OpenAI format)
 * @returns {Array} Formatted messages array
 */
function buildMessages(userMessage, conversationHistory, includeSystemInMessages = false) {
  const messages = [];
  
  // Add system message first if using OpenAI format
  if (includeSystemInMessages) {
    messages.push({
      role: 'system',
      content: SYSTEM_PROMPT
    });
  }
  
  // Add conversation history
  conversationHistory.forEach(msg => {
    if (msg.role !== 'system' || includeSystemInMessages) {
      messages.push({
        role: msg.role === 'assistant' ? 'assistant' : msg.role === 'system' ? 'system' : 'user',
        content: msg.content
      });
    }
  });
  
  // Add current user message
  messages.push({
    role: 'user',
    content: userMessage
  });
  
  return messages;
}

/**
 * Calls the AI API with the user's message and conversation history
 * @param {string} message - The user's message
 * @param {Array} conversationHistory - Previous messages in the conversation
 * @returns {Promise<Object>} AI response
 */
export async function chatWithAI(message, conversationHistory = []) {
  if (!process.env.AI_API_KEY) {
    throw new Error('AI_API_KEY is not configured');
  }

  // Determine API provider based on URL
  const isOpenAI = AI_API_URL.includes('openai.com');
  const isAnthropic = AI_API_URL.includes('anthropic.com');
  const isOpenRouter = AI_API_URL.includes('openrouter.ai');

  const messages = buildMessages(message, conversationHistory, isOpenAI || isOpenRouter);

  let requestBody;
  let headers = {
    'Content-Type': 'application/json',
  };

  if (isOpenAI) {
    // OpenAI API format
    headers['Authorization'] = `Bearer ${process.env.AI_API_KEY}`;
    
    requestBody = {
      model: AI_MODEL === 'auto' ? 'gpt-4' : AI_MODEL,
      messages: messages,
      max_tokens: 4096,
      temperature: 0.7
    };
  } else if (isAnthropic) {
    // Anthropic API format
    headers['x-api-key'] = process.env.AI_API_KEY;
    headers['anthropic-version'] = '2023-06-01';
    
    const anthropicMessages = buildMessages(message, conversationHistory, false);
    requestBody = {
      model: AI_MODEL === 'auto' ? 'claude-3-5-sonnet-20241022' : AI_MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: anthropicMessages
    };
  } else if (isOpenRouter) {
    // OpenRouter API format (supports multiple models)
    headers['Authorization'] = `Bearer ${process.env.AI_API_KEY}`;
    headers['HTTP-Referer'] = process.env.FRONTEND_URL || 'http://localhost:3000';
    headers['X-Title'] = 'AI Chat App';
    
    requestBody = {
      model: AI_MODEL === 'auto' ? 'openai/gpt-4' : AI_MODEL,
      messages: messages
    };
  } else {
    // Generic OpenAI-compatible API format
    headers['Authorization'] = `Bearer ${process.env.AI_API_KEY}`;
    
    requestBody = {
      model: AI_MODEL === 'auto' ? 'gpt-4' : AI_MODEL,
      messages: messages,
      max_tokens: 4096
    };
  }

  try {
    const response = await fetch(AI_API_URL, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error?.message || errorData.message || `API returned ${response.status}`;
      
      if (response.status === 401 || response.status === 403) {
        throw new Error(`API key authentication failed: ${errorMessage}`);
      }
      if (response.status === 429) {
        throw new Error(`Rate limit exceeded: ${errorMessage}`);
      }
      
      throw new Error(`AI API error: ${errorMessage}`);
    }

    const data = await response.json();

    // Extract response content based on API provider
    let content = '';
    if (isOpenAI || isOpenRouter) {
      // OpenAI and OpenRouter return content in choices array
      content = data.choices?.[0]?.message?.content || '';
    } else if (isAnthropic) {
      // Anthropic returns content as an array
      if (data.content && Array.isArray(data.content)) {
        content = data.content
          .filter(block => block.type === 'text')
          .map(block => block.text)
          .join('');
      }
    } else {
      // Generic format - try both OpenAI and Anthropic formats
      content = data.choices?.[0]?.message?.content || 
                (Array.isArray(data.content) 
                  ? data.content.filter(block => block.type === 'text').map(block => block.text).join('')
                  : data.content) || '';
    }

    if (!content) {
      throw new Error('Empty response from AI API');
    }

    return {
      content: content,
      model: data.model || AI_MODEL,
      usage: data.usage || null
    };

  } catch (error) {
    if (error.message.includes('fetch failed') || error.message.includes('network')) {
      throw new Error('Network error: Could not reach AI API. Please check your connection.');
    }
    throw error;
  }
}

