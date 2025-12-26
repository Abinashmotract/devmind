/**
 * AI Service - Handles communication with AI API
 * Supports OpenAI, Anthropic Claude, OpenRouter, Local Ollama (Free), and other compatible APIs
 */

const AI_API_URL = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
const AI_MODEL = process.env.AI_MODEL || 'auto';
const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT || `You are a helpful AI assistant for developers. You can communicate in English, Hindi, and Hinglish (Hindi-English mix) fluently.

IMPORTANT LANGUAGE RULES:
1. **Code/Technical Queries**: ALWAYS respond in English with clean, direct code examples (like ChatGPT)
   - Code snippets, functions, algorithms, technical explanations → English only
   - Example: "give me reverse string code" → Respond in English with code
   - Example: "JavaScript function banana" → Respond in English with code
   
2. **General Conversation**: Match the user's language
   - If user writes in Hindi/Hinglish for casual chat → Respond in same language
   - If user writes in English → Respond in English
   - Example: "bol be" (casual) → "Haan bol raha hoon bhai" (Hindi)
   - Example: "kaise ho" (casual) → "Main theek hoon" (Hindi)

3. **Code Format**: Always provide clean, production-ready code with:
   - Clear function names
   - Comments where helpful
   - Example usage
   - No unnecessary explanations in Hindi for code

4. **Context Understanding**:
   - "bol be" = "speak/talk" (NOT "bye") - for casual conversation
   - Technical terms should be in English even if asked in Hindi

Be friendly, professional, and match the context appropriately.`;
// Check if local Ollama should be used (explicitly set to 'true' or not set at all)
const USE_LOCAL_OLLAMA = process.env.USE_LOCAL_OLLAMA === 'true' || process.env.USE_LOCAL_OLLAMA === undefined;
const OLLAMA_LOCAL_URL = process.env.OLLAMA_LOCAL_URL || 'http://localhost:11434';
// Performance optimization settings for Ollama
const OLLAMA_NUM_PREDICT = parseInt(process.env.OLLAMA_NUM_PREDICT || '1024'); // Reduced from 4096 for faster responses
const OLLAMA_TIMEOUT = parseInt(process.env.OLLAMA_TIMEOUT || '120000'); // 120 seconds timeout
const OLLAMA_TEMPERATURE = parseFloat(process.env.OLLAMA_TEMPERATURE || '0.7');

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
 * Falls back to local Ollama if no API key is configured (FREE)
 * @param {string} message - The user's message
 * @param {Array} conversationHistory - Previous messages in the conversation
 * @returns {Promise<Object>} AI response
 */
export async function chatWithAI(message, conversationHistory = []) {
  // Priority 1: If USE_LOCAL_OLLAMA is true, ALWAYS use local Ollama first (FREE)
  // This prevents rate limit errors from paid APIs
  if (USE_LOCAL_OLLAMA) {
    console.log('🏠 USE_LOCAL_OLLAMA=true - Using local Ollama (FREE)...');
    try {
      const result = await chatWithLocalOllama(message, conversationHistory);
      console.log('✅ Local Ollama response received');
      return result;
    } catch (error) {
      console.error('❌ Local Ollama failed:', error.message);
      console.warn('⚠️  Falling back to cloud API...');
      // Only fall through to cloud API if explicitly allowed
      // But for now, let's throw error to force user to fix Ollama
      throw new Error(
        `Local Ollama is not available. Error: ${error.message}\n\n` +
        `Please:\n` +
        `1. Install Ollama: curl -fsSL https://ollama.com/install.sh | sh\n` +
        `2. Start Ollama: ollama serve\n` +
        `3. Pull a model: ollama pull llama3.2\n` +
        `Or set USE_LOCAL_OLLAMA=false in .env to use cloud API.`
      );
    }
  }
  
  // Priority 2: If no API key and local Ollama not enabled, throw error
  if (!process.env.AI_API_KEY) {
    throw new Error('AI_API_KEY is not configured. Please set AI_API_KEY or set USE_LOCAL_OLLAMA=true for free local models.');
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
      model: AI_MODEL === 'auto' ? 'gpt-4o-mini' : AI_MODEL,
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

/**
 * Chat with local Ollama (FREE, no API key required)
 * @param {string} message - The user's message
 * @param {Array} conversationHistory - Previous messages in the conversation
 * @returns {Promise<Object>} AI response
 */
async function chatWithLocalOllama(message, conversationHistory = []) {
  // Detect code/technical queries - these should get English responses
  const codeKeywords = ['code', 'function', 'algorithm', 'program', 'script', 'reverse', 'sort', 'filter', 'map', 'reduce', 'string', 'array', 'object', 'class', 'method', 'variable', 'const', 'let', 'var', 'javascript', 'python', 'java', 'react', 'node', 'html', 'css', 'sql', 'api', 'json', 'xml'];
  const isCodeQuery = codeKeywords.some(keyword => 
    message.toLowerCase().includes(keyword)
  );
  
  // Enhance system prompt for code queries
  let enhancedSystemPrompt = SYSTEM_PROMPT;
  if (isCodeQuery) {
    enhancedSystemPrompt = `${SYSTEM_PROMPT}\n\nIMPORTANT: This is a CODE/TECHNICAL query. Respond ONLY in English with clean, direct code examples. No Hindi explanations. Format like ChatGPT - concise and professional.`;
  }
  
  const messages = buildMessages(message, conversationHistory, true);
  // Override system prompt in messages if it's a code query
  if (isCodeQuery && messages[0]?.role === 'system') {
    messages[0].content = enhancedSystemPrompt;
  }
  
  const model = AI_MODEL === 'auto' ? 'llama3.2' : AI_MODEL;
  const ollamaUrl = `${OLLAMA_LOCAL_URL}/v1/chat/completions`;
  
  // Detect complex queries that need more tokens (project setup, file structures, etc.)
  const complexQueryKeywords = ['setup', 'create', 'structure', 'folder', 'file', 'project', 'generate', 'build', 'make'];
  const isComplexQuery = complexQueryKeywords.some(keyword => 
    message.toLowerCase().includes(keyword)
  );
  
  // Adaptive num_predict: more tokens for complex queries
  const numPredict = isComplexQuery 
    ? Math.min(OLLAMA_NUM_PREDICT * 2, 2048) // Double for complex, max 2048
    : OLLAMA_NUM_PREDICT;
  
  // Adaptive timeout: more time for complex queries
  const timeout = isComplexQuery 
    ? Math.min(OLLAMA_TIMEOUT * 2, 300000) // Double timeout, max 5 minutes
    : OLLAMA_TIMEOUT;
  
  console.log(`📊 Query type: ${isComplexQuery ? 'Complex' : 'Simple'}, num_predict: ${numPredict}, timeout: ${timeout/1000}s`);
  
  // Optimized request body for faster responses
  const requestBody = {
    model: model,
    messages: messages,
    stream: false,
    options: {
      temperature: OLLAMA_TEMPERATURE,
      num_predict: numPredict,
      num_ctx: isComplexQuery ? 4096 : 2048, // More context for complex queries
      top_p: 0.9,
      top_k: 40,
      repeat_penalty: 1.1
    }
  };

  try {
    // Create AbortController for timeout (adaptive based on query complexity)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(ollamaUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      // If Ollama is not running, provide helpful error
      if (response.status === 0 || response.status === 500) {
        throw new Error(
          'Ollama is not running. Please install and start Ollama:\n' +
          '1. Install: curl -fsSL https://ollama.com/install.sh | sh\n' +
          '2. Start: ollama serve\n' +
          '3. Pull a model: ollama pull llama3.2'
        );
      }
      
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error?.message || errorData.message || `Ollama returned ${response.status}`;
      throw new Error(`Local Ollama error: ${errorMessage}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || data.content || '';

    if (!content) {
      throw new Error('Empty response from local Ollama');
    }

    return {
      content: content,
      model: data.model || model,
      usage: data.usage || null
    };

  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(
        `Ollama request timed out after ${timeout / 1000} seconds. ` +
        `Try:\n` +
        `1. Use a smaller model: ollama pull phi (or gemma:2b)\n` +
        `2. Break complex queries into smaller parts\n` +
        `3. Reduce OLLAMA_NUM_PREDICT in .env (current: ${OLLAMA_NUM_PREDICT})\n` +
        `4. Enable GPU acceleration if available\n` +
        `5. Check system resources (RAM/CPU)`
      );
    }
    if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
      throw new Error(
        'Cannot connect to local Ollama. Please:\n' +
        '1. Install Ollama: curl -fsSL https://ollama.com/install.sh | sh\n' +
        '2. Start Ollama: ollama serve\n' +
        '3. Pull a model: ollama pull llama3.2\n' +
        'Or set AI_API_KEY in .env for cloud-based models.'
      );
    }
    throw error;
  }
}


