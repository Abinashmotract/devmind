'use client'

import { useState, useEffect, useRef } from 'react'
import { useTheme } from '../../contexts/ThemeContext'
import { useLanguage } from '../../contexts/LanguageContext'
import SetupWizard from '../SetupWizard'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  id: string
  provider?: string
  model?: string
}

export default function AIChatTab() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [providers, setProviders] = useState<any[]>([])
  const [selectedProvider, setSelectedProvider] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful AI assistant for developers.')
  const [showSystemPrompt, setShowSystemPrompt] = useState(false)
  const [showSetupWizard, setShowSetupWizard] = useState(false)
  const [providersLoaded, setProvidersLoaded] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const { theme } = useTheme()
  const { t } = useLanguage()

  useEffect(() => {
    fetchProviders()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const fetchProviders = async () => {
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      
      // Add timeout and better error handling
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout
      
      const response = await fetch(`${backendUrl}/api/ai/providers`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal
      }).catch((fetchError) => {
        clearTimeout(timeoutId)
        if (fetchError.name === 'AbortError') {
          throw new Error('Request timeout. Please check if the backend server is running.')
        }
        throw new Error(`Failed to connect to backend: ${fetchError.message}. Please ensure the backend server is running on ${backendUrl}`)
      })
      
      clearTimeout(timeoutId)
      
      if (!response.ok) {
        throw new Error(`Backend responded with status ${response.status}`)
      }
      
      const data = await response.json()
      setProvidersLoaded(true)
      
      if (data.success && data.providers && data.providers.length > 0) {
        setProviders(data.providers)
        // Auto-select first provider if none selected
        if (!selectedProvider) {
          setSelectedProvider(data.providers[0].id)
          if (data.providers[0].models && data.providers[0].models.length > 0) {
            setSelectedModel(data.providers[0].models[0])
          }
        }
        setError(null)
        setShowSetupWizard(false)
      } else {
        // No providers - show setup wizard
        setProviders([])
        setShowSetupWizard(true)
        setError(null)
      }
    } catch (err) {
      console.error('Failed to fetch providers:', err)
      setProvidersLoaded(true)
      const errorMessage = err instanceof Error 
        ? err.message 
        : 'Failed to connect to backend. Please ensure the backend server is running.'
      setError(errorMessage)
      setProviders([])
      setShowSetupWizard(true)
    }
  }

  const handleSetupComplete = () => {
    setShowSetupWizard(false)
    fetchProviders()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return
    
    if (!selectedProvider) {
      setError(t('chat.selectProviderFirst'))
      return
    }

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
      id: `user-${Date.now()}`
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setError(null)

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))

      const response = await fetch(`${backendUrl}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: selectedProvider,
          model: selectedModel || undefined,
          message: userMessage.content,
          conversationHistory,
          systemPrompt: showSystemPrompt ? systemPrompt : undefined,
          options: { temperature: 0.7 }
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        let errorMessage = errorData.error || errorData.message || `HTTP error! status: ${response.status}`
        
        // Better error messages for common issues
        if (errorMessage.includes('API key') || errorMessage.includes('Incorrect API key')) {
          errorMessage = `Invalid API key. Click "Setup Provider" button above to add a provider with a valid API key, or go to Models tab to update existing provider.`
        } else if (errorMessage.includes('not found') || errorMessage.includes('Provider not found')) {
          errorMessage = `Provider not configured. Click "Setup Provider" button above to add your first provider.`
        }
        
        throw new Error(errorMessage)
      }

      const data = await response.json()

      if (!data.content) {
        throw new Error('Invalid response format from server')
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.content,
        timestamp: new Date(),
        id: `assistant-${Date.now()}-${Math.random()}`,
        provider: data.provider,
        model: data.model
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (err) {
      console.error('Chat error:', err)
      setError(err instanceof Error ? err.message : 'Failed to get response')
      setMessages(prev => prev.filter(msg => msg.id !== userMessage.id))
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleClearChat = () => {
    setMessages([])
    setError(null)
  }

  const currentProvider = providers.find(p => p.id === selectedProvider)

  // Show setup wizard if no providers
  if (showSetupWizard && providersLoaded && providers.length === 0) {
    return <SetupWizard onComplete={handleSetupComplete} />
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center space-x-4">
          <select
            value={selectedProvider}
            onChange={(e) => {
              setSelectedProvider(e.target.value)
              const provider = providers.find(p => p.id === e.target.value)
              if (provider && provider.models.length > 0) {
                setSelectedModel(provider.models[0])
              }
            }}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            {!providersLoaded ? (
              <option value="">{t('common.loading')}</option>
            ) : providers.length === 0 ? (
              <option value="">{t('chat.noProvider')}</option>
            ) : (
              <>
                {!selectedProvider && <option value="">{t('chat.selectProvider')}</option>}
                {providers.map(provider => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name}
                  </option>
                ))}
              </>
            )}
          </select>

          {providers.length === 0 && providersLoaded && (
            <button
              onClick={() => setShowSetupWizard(true)}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm whitespace-nowrap"
            >
              + {t('chat.setupProvider')}
            </button>
          )}

          {currentProvider && currentProvider.models.length > 0 && (
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {currentProvider.models.map((model: string) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          )}

          <button
            onClick={() => setShowSystemPrompt(!showSystemPrompt)}
            className={`px-3 py-2 rounded-lg text-sm transition-all ${
              showSystemPrompt
                ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            {showSystemPrompt ? t('chat.hideSystemPrompt') : t('chat.editSystemPrompt')}
          </button>

          <button
            onClick={handleClearChat}
            className="px-3 py-2 rounded-lg text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
          >
            {t('chat.clearChat')}
          </button>
        </div>

        {showSystemPrompt && (
          <div className="mt-4">
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder={t('chat.systemPrompt')}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
              rows={3}
            />
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 dark:from-primary-600 dark:to-primary-800 mb-6">
                <span className="text-4xl">💬</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {t('chat.startConversation')}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t('chat.selectModelPrompt')}
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-3xl rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-primary-600 text-white rounded-tr-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-tl-sm'
              }`}>
                <div className="whitespace-pre-wrap break-words">{message.content}</div>
                <div className={`text-xs mt-2 ${
                  message.role === 'user' ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {message.timestamp.toLocaleTimeString()} 
                  {message.model && ` • ${message.model}`}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3">
                <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p className="text-red-700 dark:text-red-400 font-medium mb-1">{t('common.error')}</p>
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  {error.includes('API key') && (
                    <button
                      onClick={() => setShowSetupWizard(true)}
                      className="mt-2 text-sm text-red-700 dark:text-red-300 underline hover:no-underline"
                    >
                      Fix API Key →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="flex space-x-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e as any)
                }
              }}
              placeholder={t('chat.placeholder')}
              disabled={loading}
              rows={1}
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title={!selectedProvider ? t('chat.selectProviderFirst') : ''}
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                t('chat.send')
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

