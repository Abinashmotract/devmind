'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '../../contexts/LanguageContext'

interface ProjectFile {
  path: string
  content: string
  type: string
}

interface ProjectStructure {
  folders: string[]
  files: ProjectFile[]
}

interface Project {
  projectName: string
  description: string
  structure: ProjectStructure
}

export default function ProjectGeneratorTab() {
  const { t } = useLanguage()
  const [prompt, setPrompt] = useState('')
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [providers, setProviders] = useState<any[]>([])
  const [selectedProvider, setSelectedProvider] = useState('')
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set())
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null)

  useEffect(() => {
    fetchProviders()
  }, [])

  const fetchProviders = async () => {
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      const response = await fetch(`${backendUrl}/api/ai/providers`)
      const data = await response.json()
      console.log('Providers data:', data) // Debug log
      if (data.success) {
        if (data.providers && data.providers.length > 0) {
          setProviders(data.providers)
          setSelectedProvider(data.providers[0].id)
          setError(null)
        } else {
          setError('No AI providers available. Please add a provider from the Models tab.')
          setProviders([])
        }
      } else {
        setError('Failed to load providers')
        setProviders([])
      }
    } catch (err) {
      console.error('Failed to fetch providers:', err)
      setError('Failed to connect to backend. Please ensure the backend server is running.')
      setProviders([])
    }
  }

  const handleGenerate = async () => {
    if (!prompt.trim() || prompt.length < 10) {
      setError('Please enter a detailed project description (at least 10 characters)')
      return
    }

    if (!selectedProvider) {
      setError('Please select an AI provider')
      return
    }

    setLoading(true)
    setError(null)
    setProject(null)

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      const response = await fetch(`${backendUrl}/api/project/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          providerId: selectedProvider
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || errorData.error || 'Failed to generate project')
      }

      const data = await response.json()
      if (data.success && data.project) {
        setProject(data.project)
        // Auto-expand root level
        setExpandedPaths(new Set(['']))
      } else {
        throw new Error('Invalid response format')
      }
    } catch (err) {
      console.error('Generation error:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate project')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!project) return

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      const response = await fetch(`${backendUrl}/api/project/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project })
      })

      if (!response.ok) {
        throw new Error('Failed to generate ZIP file')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${project.projectName}.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download project')
    }
  }

  const togglePath = (path: string) => {
    const newExpanded = new Set(expandedPaths)
    if (newExpanded.has(path)) {
      newExpanded.delete(path)
    } else {
      newExpanded.add(path)
    }
    setExpandedPaths(newExpanded)
  }

  const renderTree = (structure: ProjectStructure) => {
    const tree: any = {}

    // Build folder tree
    structure.folders.forEach(folder => {
      const parts = folder.split('/').filter(p => p)
      let current = tree
      parts.forEach(part => {
        if (!current[part]) {
          current[part] = { type: 'folder', children: {} }
        }
        current = current[part].children
      })
    })

    // Add files to tree
    structure.files.forEach(file => {
      const parts = file.path.split('/').filter(p => p)
      const fileName = parts.pop() || 'untitled'
      let current = tree
      
      parts.forEach(part => {
        if (!current[part]) {
          current[part] = { type: 'folder', children: {} }
        }
        current = current[part].children
      })
      
      current[fileName] = { type: 'file', file }
    })

    const renderNode = (name: string, node: any, path: string = '', depth: number = 0) => {
      const fullPath = path ? `${path}/${name}` : name
      const isExpanded = expandedPaths.has(fullPath)
      const isFolder = node.type === 'folder'

      return (
        <div key={fullPath} className="select-none">
          <div
            className={`flex items-center py-1 px-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded ${
              isFolder ? 'cursor-pointer' : ''
            }`}
            onClick={() => isFolder && togglePath(fullPath)}
            style={{ paddingLeft: `${depth * 16 + 8}px` }}
          >
            {isFolder ? (
              <>
                <span className="mr-2">{isExpanded ? '📂' : '📁'}</span>
                <span className="text-gray-700 dark:text-gray-300 font-medium">{name}/</span>
              </>
            ) : (
              <>
                <span className="mr-2">📄</span>
                <span 
                  className={`text-gray-600 dark:text-gray-400 cursor-pointer hover:text-primary-600 dark:hover:text-primary-400 ${
                    selectedFile?.path === node.file?.path ? 'text-primary-600 dark:text-primary-400 font-semibold' : ''
                  }`}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (node.file) {
                      setSelectedFile(node.file)
                    }
                  }}
                >
                  {name}
                </span>
                <span className="ml-2 text-xs text-gray-500 dark:text-gray-500">
                  ({node.file?.type || 'text'})
                </span>
              </>
            )}
          </div>
          {isFolder && isExpanded && node.children && (
            <div>
              {Object.entries(node.children).map(([childName, childNode]: [string, any]) =>
                renderNode(childName, childNode, fullPath, depth + 1)
              )}
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 max-h-96 overflow-y-auto">
        {Object.entries(tree).map(([name, node]: [string, any]) =>
          renderNode(name, node, '', 0)
        )}
      </div>
    )
  }

  return (
    <div className="h-full p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {t('projectGen.title')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {t('projectGen.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Input */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('projectGen.selectProvider')}
              </label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white mb-4"
                disabled={providers.length === 0}
              >
                {providers.length === 0 ? (
                  <option value="">No providers available</option>
                ) : (
                  providers.map(provider => (
                    <option key={provider.id} value={provider.id}>
                      {provider.name}
                    </option>
                  ))
                )}
              </select>
              {providers.length === 0 && (
                <p className="text-xs text-yellow-600 dark:text-yellow-400 mb-4">
                  ⚠️ No providers configured. Go to <strong>Models</strong> tab to add a provider.
                </p>
              )}

              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('projectGen.projectDescription')} *
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: Create a Next.js 14 app with TypeScript, Tailwind CSS, authentication, and a dashboard page. Include API routes and database setup."
                className="w-full h-48 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
                disabled={loading}
              />
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Be specific: mention framework, language, features, and structure you want
              </p>

              <button
                onClick={handleGenerate}
                disabled={loading || !prompt.trim() || !selectedProvider}
                className="w-full mt-4 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </span>
                ) : (
                  `🚀 ${t('projectGen.generate')}`
                )}
              </button>

              {error && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}
            </div>

            {/* Example Prompts */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                {t('projectGen.examplePrompts')}
              </h3>
              <div className="space-y-2">
                {[
                  'Next.js 14 app with TypeScript and Tailwind CSS',
                  'Express.js REST API with MongoDB and JWT auth',
                  'React component library with Storybook',
                  'Python CLI tool with Click framework',
                  'Node.js microservice with Docker setup'
                ].map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setPrompt(example)}
                    className="w-full text-left px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 transition-all"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Output */}
          <div className="space-y-4">
            {project ? (
              <>
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {project.projectName}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {project.description}
                      </p>
                    </div>
                    <button
                      onClick={handleDownload}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm flex items-center space-x-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>{t('projectGen.download')}</span>
                    </button>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      {t('projectGen.projectStructure')}
                    </h4>
                    {renderTree(project.structure)}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Files: </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {project.structure.files.length}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Folders: </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {project.structure.folders.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* File Preview */}
                {selectedFile && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {t('projectGen.filePreview')}: {selectedFile.path}
                      </h4>
                      <button
                        onClick={() => setSelectedFile(null)}
                        className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 max-h-96 overflow-y-auto">
                      <pre className="text-xs text-gray-900 dark:text-gray-100 font-mono whitespace-pre-wrap break-words">
                        {selectedFile.content}
                      </pre>
                    </div>
                    <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      Type: {selectedFile.type} • {selectedFile.content.length} characters
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-200 dark:border-gray-700 text-center">
                <div className="text-6xl mb-4">🚀</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {t('projectGen.noProject')}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {t('projectGen.enterDescription')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

