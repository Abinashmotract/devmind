'use client'

import { useState } from 'react'

export default function FileAnalyzerTab() {
  const [fileContent, setFileContent] = useState('')
  const [fileName, setFileName] = useState('')
  const [analysis, setAnalysis] = useState<any>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      const reader = new FileReader()
      reader.onload = (event) => {
        setFileContent(event.target?.result as string)
      }
      reader.readAsText(file)
    }
  }

  const analyzeFile = () => {
    if (!fileContent) return

    const lines = fileContent.split('\n')
    const analysis = {
      fileName,
      lineCount: lines.length,
      characterCount: fileContent.length,
      wordCount: fileContent.split(/\s+/).filter(w => w).length,
      language: detectLanguage(fileName),
      hasComments: /\/\//.test(fileContent) || /\/\*/.test(fileContent),
      hasFunctions: /function\s+\w+/.test(fileContent) || /const\s+\w+\s*=/.test(fileContent),
      complexity: estimateComplexity(fileContent)
    }
    setAnalysis(analysis)
  }

  const detectLanguage = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase()
    const langMap: Record<string, string> = {
      'js': 'JavaScript',
      'ts': 'TypeScript',
      'jsx': 'React',
      'tsx': 'React TypeScript',
      'py': 'Python',
      'java': 'Java',
      'cpp': 'C++',
      'c': 'C',
      'go': 'Go',
      'rs': 'Rust',
      'php': 'PHP',
      'rb': 'Ruby',
      'swift': 'Swift',
      'kt': 'Kotlin',
      'html': 'HTML',
      'css': 'CSS',
      'json': 'JSON',
      'xml': 'XML',
      'md': 'Markdown'
    }
    return langMap[ext || ''] || 'Unknown'
  }

  const estimateComplexity = (content: string) => {
    const loops = (content.match(/for\s*\(|while\s*\(|forEach|map|filter/g) || []).length
    const conditions = (content.match(/if\s*\(|else\s*if|switch/g) || []).length
    const functions = (content.match(/function|=>|def\s+\w+/g) || []).length
    
    if (loops + conditions + functions < 5) return 'Low'
    if (loops + conditions + functions < 15) return 'Medium'
    return 'High'
  }

  return (
    <div className="h-full p-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">File Analyzer</h2>
        
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Upload File
            </label>
            <input
              type="file"
              onChange={handleFileUpload}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          {fileContent && (
            <>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {fileName || 'File Content'}
                  </h3>
                  <button
                    onClick={analyzeFile}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg"
                  >
                    Analyze
                  </button>
                </div>
                <textarea
                  value={fileContent}
                  onChange={(e) => setFileContent(e.target.value)}
                  className="w-full h-96 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono text-sm"
                />
              </div>

              {analysis && (
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Analysis Results
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Language</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {analysis.language}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Lines</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {analysis.lineCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Words</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {analysis.wordCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Complexity</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {analysis.complexity}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex space-x-6">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${
                          analysis.hasComments ? 'bg-green-500' : 'bg-gray-300'
                        }`} />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Has Comments</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${
                          analysis.hasFunctions ? 'bg-green-500' : 'bg-gray-300'
                        }`} />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Has Functions</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

