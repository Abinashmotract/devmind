'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '../contexts/LanguageContext'

interface SetupWizardProps {
  onComplete: () => void
}

export default function SetupWizard({ onComplete }: SetupWizardProps) {
  const { t } = useLanguage()
  const [step, setStep] = useState(1)
  const [providerType, setProviderType] = useState('openai')
  const [apiKey, setApiKey] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const providerConfigs = {
    openai: {
      name: 'OpenAI',
      defaultUrl: 'https://api.openai.com/v1',
      keyPlaceholder: 'sk-...',
      helpUrl: 'https://platform.openai.com/account/api-keys'
    },
    anthropic: {
      name: 'Anthropic Claude',
      defaultUrl: 'https://api.anthropic.com/v1',
      keyPlaceholder: 'sk-ant-...',
      helpUrl: 'https://console.anthropic.com/settings/keys'
    },
    deepseek: {
      name: 'DeepSeek',
      defaultUrl: 'https://api.deepseek.com/v1',
      keyPlaceholder: 'sk-...',
      helpUrl: 'https://platform.deepseek.com/api_keys'
    },
    huggingface: {
      name: 'Hugging Face',
      defaultUrl: 'https://api-inference.huggingface.co',
      keyPlaceholder: 'hf_...',
      helpUrl: 'https://huggingface.co/settings/tokens'
    },
    local: {
      name: 'Local LLM (Ollama)',
      defaultUrl: 'http://localhost:11434',
      keyPlaceholder: 'Not required for local',
      helpUrl: 'https://ollama.ai'
    }
  }

  const currentConfig = providerConfigs[providerType as keyof typeof providerConfigs]
  
  // Auto-set baseUrl when provider type changes
  const [baseUrl, setBaseUrl] = useState(providerConfigs.openai.defaultUrl)

  useEffect(() => {
    // Update baseUrl when provider type changes
    const config = providerConfigs[providerType as keyof typeof providerConfigs]
    setBaseUrl(config.defaultUrl)
    setError('') // Clear errors when changing provider
  }, [providerType])

  const handleAddProvider = async () => {
    if (providerType !== 'local' && !apiKey.trim()) {
      setError(t('setup.apiKeyRequired'))
      return
    }
    
    // Use default URL if empty (shouldn't happen, but just in case)
    const finalBaseUrl = baseUrl.trim() || currentConfig.defaultUrl
    const finalName = name.trim() || currentConfig.name

    setLoading(true)
    setError('')

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      const response = await fetch(`${backendUrl}/api/ai/providers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: providerType,
          name: finalName,
          baseUrl: finalBaseUrl,
          apiKey: apiKey.trim() || undefined
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to add provider')
      }

      onComplete()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add provider')
    } finally {
      setLoading(false)
    }
  }

  if (step === 1) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 mb-4">
              <span className="text-4xl">🚀</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {t('setup.title')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {t('setup.subtitle')}
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('setup.chooseProvider')}
              </label>
              <select
                value={providerType}
                onChange={(e) => {
                  setProviderType(e.target.value)
                  setBaseUrl(providerConfigs[e.target.value as keyof typeof providerConfigs].defaultUrl)
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
              >
                <option value="openai">OpenAI (GPT-4, GPT-3.5)</option>
                <option value="anthropic">Anthropic Claude</option>
                <option value="deepseek">DeepSeek</option>
                <option value="huggingface">Hugging Face</option>
                <option value="local">Local LLM (Ollama/LM Studio)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('setup.providerNameOptional')}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={currentConfig.name}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Leave empty to use default name: {currentConfig.name}
              </p>
            </div>

            {providerType !== 'local' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('setup.apiKey')} *
                  <a
                    href={currentConfig.helpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-primary-600 dark:text-primary-400 hover:underline text-xs"
                  >
                    {t('setup.getApiKey')}
                  </a>
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={currentConfig.keyPlaceholder}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('setup.baseUrl')} <span className="text-gray-400 font-normal">{t('setup.baseUrlHint')}</span>
              </label>
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder={currentConfig.defaultUrl}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono text-sm"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Default URL for {currentConfig.name}. Only change if using a custom endpoint.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              onClick={handleAddProvider}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t('setup.adding') : t('setup.addProvider')}
            </button>
            <button
              onClick={onComplete}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              {t('setup.skip')}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              {t('setup.noApiKey')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return null
}

