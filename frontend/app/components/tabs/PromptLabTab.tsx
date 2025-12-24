'use client'

import { useState, useEffect } from 'react'

interface ComparisonResult {
  providerId: string
  providerName: string
  content: string
  model: string
  success: boolean
  error?: string
}

export default function PromptLabTab() {
  const [prompt, setPrompt] = useState('')
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful AI assistant.')
  const [providers, setProviders] = useState<any[]>([])
  const [selectedProviders, setSelectedProviders] = useState<string[]>([])
  const [results, setResults] = useState<ComparisonResult[]>([])
  const [loading, setLoading] = useState(false)
  const [savedPrompts, setSavedPrompts] = useState<any[]>([])

  useEffect(() => {
    fetchProviders()
    loadSavedPrompts()
  }, [])

  const fetchProviders = async () => {
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      const response = await fetch(`${backendUrl}/api/ai/providers`)
      const data = await response.json()
      if (data.success) {
        setProviders(data.providers)
        setSelectedProviders(data.providers.slice(0, 2).map((p: any) => p.id))
      }
    } catch (err) {
      console.error('Failed to fetch providers:', err)
    }
  }

  const loadSavedPrompts = () => {
    const saved = localStorage.getItem('savedPrompts')
    if (saved) {
      setSavedPrompts(JSON.parse(saved))
    }
  }

  const handleRun = async () => {
    if (!prompt.trim() || selectedProviders.length === 0) return

    setLoading(true)
    setResults([])

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      const response = await fetch(`${backendUrl}/api/ai/chat/multiple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerIds: selectedProviders,
          message: prompt,
          systemPrompt,
          options: { temperature: 0.7 }
        })
      })

      if (!response.ok) {
        throw new Error('Failed to run comparison')
      }

      const data = await response.json()
      
      const formattedResults = data.results.map((result: any) => ({
        providerId: result.providerId,
        providerName: providers.find(p => p.id === result.providerId)?.name || result.providerId,
        content: result.content || '',
        model: result.model || '',
        success: result.success,
        error: result.error
      }))

      setResults(formattedResults)
    } catch (err) {
      console.error('Comparison error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSavePrompt = () => {
    if (!prompt.trim()) return
    const newPrompt = {
      id: Date.now().toString(),
      prompt,
      systemPrompt,
      createdAt: new Date().toISOString()
    }
    const updated = [...savedPrompts, newPrompt]
    setSavedPrompts(updated)
    localStorage.setItem('savedPrompts', JSON.stringify(updated))
  }

  const handleLoadPrompt = (savedPrompt: any) => {
    setPrompt(savedPrompt.prompt)
    setSystemPrompt(savedPrompt.systemPrompt)
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Prompt Lab</h2>
            <p className="text-gray-600 dark:text-gray-400">Test prompts across multiple models</p>
          </div>
          <button
            onClick={handleSavePrompt}
            disabled={!prompt.trim()}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Prompt
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
          {/* Left Panel - Input */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                System Prompt
              </label>
              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
                rows={3}
              />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                User Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
                rows={8}
                placeholder="Enter your prompt here..."
              />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Providers
              </label>
              <div className="space-y-2">
                {providers.map(provider => (
                  <label key={provider.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={selectedProviders.includes(provider.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedProviders([...selectedProviders, provider.id])
                        } else {
                          setSelectedProviders(selectedProviders.filter(id => id !== provider.id))
                        }
                      }}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{provider.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleRun}
              disabled={loading || !prompt.trim() || selectedProviders.length === 0}
              className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Running...' : 'Run Comparison'}
            </button>

            {/* Saved Prompts */}
            {savedPrompts.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Saved Prompts</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {savedPrompts.map(saved => (
                    <button
                      key={saved.id}
                      onClick={() => handleLoadPrompt(saved)}
                      className="w-full text-left px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
                    >
                      {saved.prompt.substring(0, 50)}...
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Results */}
          <div className="lg:col-span-2">
            {results.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {result.providerName}
                      </h3>
                      {result.model && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">{result.model}</span>
                      )}
                    </div>
                    {result.success ? (
                      <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {result.content}
                      </div>
                    ) : (
                      <div className="text-red-600 dark:text-red-400">
                        Error: {result.error}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="text-6xl mb-4">🧪</div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No results yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Enter a prompt and run comparison to see side-by-side results
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

