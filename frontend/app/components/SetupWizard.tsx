'use client'

import { useLanguage } from '../contexts/LanguageContext'

interface SetupWizardProps {
  onComplete: () => void
}

export default function SetupWizard({ onComplete }: SetupWizardProps) {
  const { t } = useLanguage()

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

        <div className="flex justify-center">
          <button
            onClick={onComplete}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg"
          >
            {t('setup.skip')}
          </button>
        </div>
      </div>
    </div>
  )
}

