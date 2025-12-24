# API Key Troubleshooting Guide

## Problem: "Incorrect API key provided: 1234"

This error occurs when:
1. A provider was added with an invalid/placeholder API key
2. The backend server wasn't restarted after updating `.env`
3. A custom provider with invalid key is being used

## Solutions

### Solution 1: Remove Invalid Provider

1. Go to **Models** tab in DevMind
2. Find the provider with invalid API key (usually named "test@gmail.com" or similar)
3. Delete that provider
4. Use the provider from `.env` file instead

### Solution 2: Restart Backend Server

After updating `.env` file, **always restart the backend**:

```bash
cd /home/aayandell/Documents/DevMind/backend
./restart-backend.sh
```

Or manually:
```bash
# Kill existing server
pkill -f "node.*server.js"

# Start server
cd backend
npm run dev
```

### Solution 3: Check .env File

Verify your `.env` file has correct API key:

```bash
cd backend
cat .env | grep OPENAI_API_KEY
```

The API key should:
- Start with `sk-` for OpenAI
- Be at least 20+ characters long
- NOT be "1234" or any placeholder

### Solution 4: Use Correct Provider

1. In AI Chat tab, check the provider dropdown
2. Make sure you select the provider from `.env` (usually named "OpenAI")
3. NOT the custom provider with invalid key

## How to Verify

1. Check backend logs:
   ```bash
   tail -f /tmp/backend.log
   ```
   Look for: `✅ Registered provider: openai (OpenAI)`

2. Check providers endpoint:
   ```bash
   curl http://localhost:5000/api/ai/providers
   ```
   Should show providers with valid keys

3. Test in frontend:
   - Go to AI Chat tab
   - Select provider from dropdown
   - Try sending a message

## Prevention

- Always use valid API keys (get from provider's website)
- Restart backend after changing `.env`
- Don't use placeholder keys like "1234"
- Delete invalid providers from Models tab

