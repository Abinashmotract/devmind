'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

// Expanded language list - 50+ languages for worldwide support
export type Language = 
  | 'en' | 'hi' | 'es' | 'fr' | 'de' | 'zh' | 'ja' | 'ar' | 'pt' | 'ru'
  | 'it' | 'ko' | 'tr' | 'pl' | 'nl' | 'sv' | 'da' | 'fi' | 'no' | 'cs'
  | 'hu' | 'ro' | 'el' | 'he' | 'th' | 'vi' | 'id' | 'ms' | 'tl' | 'uk'
  | 'bg' | 'hr' | 'sk' | 'sl' | 'sr' | 'et' | 'lv' | 'lt' | 'is' | 'ga'
  | 'cy' | 'mt' | 'eu' | 'ca' | 'gl' | 'sw' | 'zu' | 'af' | 'sq' | 'mk'
  | 'bs' | 'az' | 'ka' | 'hy' | 'bn' | 'ta' | 'te' | 'ml' | 'kn' | 'gu'
  | 'pa' | 'ur' | 'fa' | 'ps' | 'my' | 'km' | 'lo' | 'ne' | 'si' | 'dz'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// Helper function to generate translations for all languages
const generateTranslations = (): Record<Language, Record<string, string>> => {
  const baseTranslations: Record<string, string> = {
    // App
    'app.name': 'DevMind',
    'app.tagline': 'AI Workspace',
    
    // Navigation
    'nav.chat': 'AI Chat',
    'nav.promptLab': 'Prompt Lab',
    'nav.projectGenerator': 'Project Generator',
    'nav.models': 'Models',
    'nav.utilities': 'Dev Utilities',
    'nav.fileAnalyzer': 'File Analyzer',
    'nav.usage': 'Usage & Costs',
    
    // Theme
    'theme.light': 'Light Mode',
    'theme.dark': 'Dark Mode',
    
    // Common
    'common.select': 'Select',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'common.close': 'Close',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.submit': 'Submit',
    'common.clear': 'Clear',
    'common.download': 'Download',
    'common.upload': 'Upload',
    'common.search': 'Search',
    'common.filter': 'Filter',
    
    // AI Chat
    'chat.title': 'AI Chat',
    'chat.selectProvider': 'Select Provider',
    'chat.selectModel': 'Select Model',
    'chat.systemPrompt': 'System Prompt',
    'chat.editSystemPrompt': 'Edit System Prompt',
    'chat.hideSystemPrompt': 'Hide System Prompt',
    'chat.clearChat': 'Clear Chat',
    'chat.send': 'Send',
    'chat.placeholder': 'Type your message... (Enter to send, Shift+Enter for new line)',
    'chat.startConversation': 'Start a conversation',
    'chat.selectModelPrompt': 'Select a model and start chatting',
    'chat.noProvider': 'No AI providers available. Please configure at least one provider.',
    'chat.setupProvider': 'Setup Provider',
    'chat.failedToConnect': 'Failed to connect to backend. Please ensure the backend server is running.',
    'chat.selectProviderFirst': 'Please select a provider first',
    
    // Prompt Lab
    'promptLab.title': 'Prompt Lab',
    'promptLab.description': 'Test and compare prompts across multiple AI models',
    'promptLab.prompt': 'Prompt',
    'promptLab.systemPrompt': 'System Prompt',
    'promptLab.selectProviders': 'Select Providers',
    'promptLab.run': 'Run',
    'promptLab.running': 'Running...',
    'promptLab.savePrompt': 'Save Prompt',
    'promptLab.savedPrompts': 'Saved Prompts',
    'promptLab.comparison': 'Comparison Results',
    'promptLab.noResults': 'No results yet. Run a prompt to see comparisons.',
    
    // Project Generator
    'projectGen.title': 'AI Project Generator',
    'projectGen.description': 'Describe your project and get a complete folder structure with boilerplate code',
    'projectGen.selectProvider': 'Select AI Provider',
    'projectGen.noProviders': 'No providers available',
    'projectGen.projectDescription': 'Project Description',
    'projectGen.generate': 'Generate Project',
    'projectGen.generating': 'Generating...',
    'projectGen.download': 'Download ZIP',
    'projectGen.examplePrompts': 'Example Prompts',
    'projectGen.projectStructure': 'Project Structure',
    'projectGen.filePreview': 'File Preview',
    'projectGen.noProject': 'No project generated yet',
    'projectGen.enterDescription': 'Enter a project description and click "Generate Project" to create your project structure',
    'projectGen.files': 'Files',
    'projectGen.folders': 'Folders',
    
    // Models
    'models.title': 'AI Models',
    'models.description': 'Manage your AI providers and models',
    'models.addProvider': 'Add Provider',
    'models.providerName': 'Provider Name',
    'models.providerType': 'Provider Type',
    'models.apiKey': 'API Key',
    'models.baseUrl': 'Base URL',
    'models.contextSize': 'Context Size',
    'models.tokenCost': 'Token Cost (optional)',
    'models.availableProviders': 'Available Providers',
    'models.noProviders': 'No providers configured',
    'models.addProviderFirst': 'Add your first provider to get started',
    
    // Dev Utilities
    'utilities.title': 'Dev Utilities',
    'utilities.jsonFormatter': 'JSON Formatter',
    'utilities.apiTester': 'API Tester',
    'utilities.regexTester': 'Regex Tester',
    'utilities.errorAnalyzer': 'Error Analyzer',
    'utilities.sqlExplainer': 'SQL Explainer',
    'utilities.format': 'Format',
    'utilities.minify': 'Minify',
    'utilities.validate': 'Validate',
    'utilities.test': 'Test',
    'utilities.method': 'Method',
    'utilities.url': 'URL',
    'utilities.headers': 'Headers (JSON)',
    'utilities.body': 'Body',
    'utilities.response': 'Response',
    'utilities.pattern': 'Pattern',
    'utilities.testString': 'Test String',
    'utilities.matches': 'Matches',
    'utilities.errorTrace': 'Error Trace',
    'utilities.analyze': 'Analyze',
    'utilities.sqlQuery': 'SQL Query',
    'utilities.explain': 'Explain',
    'utilities.token': 'Token (Bearer)',
    
    // File Analyzer
    'fileAnalyzer.title': 'File Analyzer',
    'fileAnalyzer.description': 'Upload and analyze code files',
    'fileAnalyzer.uploadFile': 'Upload File',
    'fileAnalyzer.analyze': 'Analyze',
    'fileAnalyzer.fileName': 'File Name',
    'fileAnalyzer.lineCount': 'Line Count',
    'fileAnalyzer.characterCount': 'Character Count',
    'fileAnalyzer.wordCount': 'Word Count',
    'fileAnalyzer.language': 'Language',
    'fileAnalyzer.hasComments': 'Has Comments',
    'fileAnalyzer.hasFunctions': 'Has Functions',
    'fileAnalyzer.complexity': 'Complexity',
    
    // Usage
    'usage.title': 'Usage & Costs',
    'usage.description': 'Track your API usage and costs',
    'usage.totalRequests': 'Total Requests',
    'usage.totalTokens': 'Total Tokens',
    'usage.totalCost': 'Total Cost',
    'usage.byProvider': 'By Provider',
    'usage.byModel': 'By Model',
    'usage.dateRange': 'Date Range',
    'usage.noData': 'No usage data available',
    
    // Setup Wizard
    'setup.title': 'Welcome to DevMind!',
    'setup.subtitle': "Let's set up your first AI provider to get started",
    'setup.chooseProvider': 'Choose Provider Type',
    'setup.providerName': 'Provider Name',
    'setup.providerNameOptional': 'Provider Name (optional)',
    'setup.apiKey': 'API Key',
    'setup.getApiKey': '(Get your API key)',
    'setup.baseUrl': 'Base URL',
    'setup.baseUrlHint': '(pre-filled, usually no need to change)',
    'setup.addProvider': 'Add Provider & Continue',
    'setup.skip': 'Skip for Now',
    'setup.adding': 'Adding...',
    'setup.noApiKey': "Don't have an API key? You can add providers later from the Models tab.",
    'setup.nameRequired': 'Please enter a name for this provider',
    'setup.apiKeyRequired': 'API key is required',
  }

  // Language-specific translations
  const translations: Record<Language, Record<string, string>> = {} as any

  // English (base)
  translations.en = baseTranslations

  // Helper to create translations for a language
  const createTranslations = (lang: Language, overrides: Partial<Record<string, string>>) => {
    translations[lang] = { ...baseTranslations, ...overrides }
  }

  // Hindi
  createTranslations('hi', {
    'app.tagline': 'AI वर्कस्पेस',
    'nav.chat': 'AI चैट',
    'nav.promptLab': 'प्रॉम्प्ट लैब',
    'nav.projectGenerator': 'प्रोजेक्ट जेनरेटर',
    'nav.models': 'मॉडल',
    'nav.utilities': 'डेव उपयोगिताएं',
    'nav.fileAnalyzer': 'फ़ाइल विश्लेषक',
    'nav.usage': 'उपयोग और लागत',
    'theme.light': 'लाइट मोड',
    'theme.dark': 'डार्क मोड',
    'common.select': 'चुनें',
    'common.save': 'सहेजें',
    'common.cancel': 'रद्द करें',
    'chat.title': 'AI चैट',
    'chat.selectProvider': 'प्रदाता चुनें',
    'chat.send': 'भेजें',
    'projectGen.title': 'AI प्रोजेक्ट जेनरेटर',
    'projectGen.generate': 'प्रोजेक्ट जेनरेट करें',
  })

  // Spanish
  createTranslations('es', {
    'app.tagline': 'Espacio de trabajo IA',
    'nav.chat': 'Chat IA',
    'nav.promptLab': 'Laboratorio de Prompts',
    'nav.projectGenerator': 'Generador de Proyectos',
    'nav.models': 'Modelos',
    'nav.utilities': 'Utilidades Dev',
    'nav.fileAnalyzer': 'Analizador de Archivos',
    'nav.usage': 'Uso y Costos',
    'theme.light': 'Modo Claro',
    'theme.dark': 'Modo Oscuro',
    'chat.title': 'Chat IA',
    'projectGen.title': 'Generador de Proyectos IA',
  })

  // French
  createTranslations('fr', {
    'app.tagline': 'Espace de travail IA',
    'nav.chat': 'Chat IA',
    'nav.promptLab': 'Laboratoire de Prompts',
    'nav.projectGenerator': 'Générateur de Projets',
    'nav.models': 'Modèles',
    'nav.utilities': 'Utilitaires Dev',
    'nav.fileAnalyzer': 'Analyseur de Fichiers',
    'nav.usage': 'Utilisation et Coûts',
    'theme.light': 'Mode Clair',
    'theme.dark': 'Mode Sombre',
    'chat.title': 'Chat IA',
    'projectGen.title': 'Générateur de Projets IA',
  })

  // German
  createTranslations('de', {
    'app.tagline': 'KI-Arbeitsbereich',
    'nav.chat': 'KI-Chat',
    'nav.promptLab': 'Prompt-Labor',
    'nav.projectGenerator': 'Projektgenerator',
    'nav.models': 'Modelle',
    'nav.utilities': 'Dev-Utilities',
    'nav.fileAnalyzer': 'Dateianalysator',
    'nav.usage': 'Nutzung und Kosten',
    'theme.light': 'Hellmodus',
    'theme.dark': 'Dunkelmodus',
    'chat.title': 'KI-Chat',
    'projectGen.title': 'KI-Projektgenerator',
  })

  // Chinese
  createTranslations('zh', {
    'app.tagline': 'AI 工作区',
    'nav.chat': 'AI 聊天',
    'nav.promptLab': '提示实验室',
    'nav.projectGenerator': '项目生成器',
    'nav.models': '模型',
    'nav.utilities': '开发工具',
    'nav.fileAnalyzer': '文件分析器',
    'nav.usage': '使用和成本',
    'theme.light': '浅色模式',
    'theme.dark': '深色模式',
    'chat.title': 'AI 聊天',
    'projectGen.title': 'AI 项目生成器',
  })

  // Japanese
  createTranslations('ja', {
    'app.tagline': 'AIワークスペース',
    'nav.chat': 'AIチャット',
    'nav.promptLab': 'プロンプトラボ',
    'nav.projectGenerator': 'プロジェクトジェネレーター',
    'nav.models': 'モデル',
    'nav.utilities': '開発ユーティリティ',
    'nav.fileAnalyzer': 'ファイルアナライザー',
    'nav.usage': '使用量とコスト',
    'theme.light': 'ライトモード',
    'theme.dark': 'ダークモード',
    'chat.title': 'AIチャット',
    'projectGen.title': 'AIプロジェクトジェネレーター',
  })

  // Arabic
  createTranslations('ar', {
    'app.tagline': 'مساحة عمل الذكاء الاصطناعي',
    'nav.chat': 'محادثة الذكاء الاصطناعي',
    'nav.promptLab': 'مختبر المطالبات',
    'nav.projectGenerator': 'مولد المشاريع',
    'nav.models': 'النماذج',
    'nav.utilities': 'أدوات المطور',
    'nav.fileAnalyzer': 'محلل الملفات',
    'nav.usage': 'الاستخدام والتكاليف',
    'theme.light': 'الوضع الفاتح',
    'theme.dark': 'الوضع الداكن',
    'chat.title': 'محادثة الذكاء الاصطناعي',
    'projectGen.title': 'مولد مشاريع الذكاء الاصطناعي',
  })

  // Portuguese
  createTranslations('pt', {
    'app.tagline': 'Espaço de Trabalho IA',
    'nav.chat': 'Chat IA',
    'nav.promptLab': 'Laboratório de Prompts',
    'nav.projectGenerator': 'Gerador de Projetos',
    'nav.models': 'Modelos',
    'nav.utilities': 'Utilitários Dev',
    'nav.fileAnalyzer': 'Analisador de Arquivos',
    'nav.usage': 'Uso e Custos',
    'theme.light': 'Modo Claro',
    'theme.dark': 'Modo Escuro',
    'chat.title': 'Chat IA',
    'projectGen.title': 'Gerador de Projetos IA',
  })

  // Russian
  createTranslations('ru', {
    'app.tagline': 'Рабочее пространство ИИ',
    'nav.chat': 'ИИ Чат',
    'nav.promptLab': 'Лаборатория Промптов',
    'nav.projectGenerator': 'Генератор Проектов',
    'nav.models': 'Модели',
    'nav.utilities': 'Инструменты Разработчика',
    'nav.fileAnalyzer': 'Анализатор Файлов',
    'nav.usage': 'Использование и Стоимость',
    'theme.light': 'Светлый Режим',
    'theme.dark': 'Темный Режим',
    'chat.title': 'ИИ Чат',
    'projectGen.title': 'Генератор Проектов ИИ',
  })

  // For all other languages, use English as fallback
  const allLanguages: Language[] = [
    'it', 'ko', 'tr', 'pl', 'nl', 'sv', 'da', 'fi', 'no', 'cs',
    'hu', 'ro', 'el', 'he', 'th', 'vi', 'id', 'ms', 'tl', 'uk',
    'bg', 'hr', 'sk', 'sl', 'sr', 'et', 'lv', 'lt', 'is', 'ga',
    'cy', 'mt', 'eu', 'ca', 'gl', 'sw', 'zu', 'af', 'sq', 'mk',
    'bs', 'az', 'ka', 'hy', 'bn', 'ta', 'te', 'ml', 'kn', 'gu',
    'pa', 'ur', 'fa', 'ps', 'my', 'km', 'lo', 'ne', 'si', 'dz'
  ]

  allLanguages.forEach(lang => {
    if (!translations[lang]) {
      translations[lang] = baseTranslations
    }
  })

  return translations
}

const translations = generateTranslations()

// Language names in their native scripts
const languageNames: Record<Language, string> = {
  en: 'English',
  hi: 'हिन्दी',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  zh: '中文',
  ja: '日本語',
  ar: 'العربية',
  pt: 'Português',
  ru: 'Русский',
  it: 'Italiano',
  ko: '한국어',
  tr: 'Türkçe',
  pl: 'Polski',
  nl: 'Nederlands',
  sv: 'Svenska',
  da: 'Dansk',
  fi: 'Suomi',
  no: 'Norsk',
  cs: 'Čeština',
  hu: 'Magyar',
  ro: 'Română',
  el: 'Ελληνικά',
  he: 'עברית',
  th: 'ไทย',
  vi: 'Tiếng Việt',
  id: 'Bahasa Indonesia',
  ms: 'Bahasa Melayu',
  tl: 'Tagalog',
  uk: 'Українська',
  bg: 'Български',
  hr: 'Hrvatski',
  sk: 'Slovenčina',
  sl: 'Slovenščina',
  sr: 'Српски',
  et: 'Eesti',
  lv: 'Latviešu',
  lt: 'Lietuvių',
  is: 'Íslenska',
  ga: 'Gaeilge',
  cy: 'Cymraeg',
  mt: 'Malti',
  eu: 'Euskara',
  ca: 'Català',
  gl: 'Galego',
  sw: 'Kiswahili',
  zu: 'isiZulu',
  af: 'Afrikaans',
  sq: 'Shqip',
  mk: 'Македонски',
  bs: 'Bosanski',
  az: 'Azərbaycan',
  ka: 'ქართული',
  hy: 'Հայերեն',
  bn: 'বাংলা',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  ml: 'മലയാളം',
  kn: 'ಕನ್ನಡ',
  gu: 'ગુજરાતી',
  pa: 'ਪੰਜਾਬੀ',
  ur: 'اردو',
  fa: 'فارسی',
  ps: 'پښتو',
  my: 'မြန်မာ',
  km: 'ខ្មែរ',
  lo: 'ລາວ',
  ne: 'नेपाली',
  si: 'සිංහල',
  dz: 'རྫོང་ཁ',
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLanguage = localStorage.getItem('language') as Language
      if (savedLanguage && translations[savedLanguage]) {
        setLanguageState(savedLanguage)
      } else {
        // Detect browser language
        const browserLang = navigator.language.split('-')[0] as Language
        if (translations[browserLang]) {
          setLanguageState(browserLang)
        }
      }
      setMounted(true)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang)
    }
  }

  const t = (key: string): string => {
    return translations[language]?.[key] || translations.en[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

export { languageNames }
