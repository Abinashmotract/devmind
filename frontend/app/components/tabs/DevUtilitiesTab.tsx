'use client'

import { useState } from 'react'

type UtilityType = 'json' | 'api' | 'regex' | 'error' | 'sql' | 'website-search' | 'responsive' | 'mobile-check'

export default function DevUtilitiesTab() {
  const [activeUtility, setActiveUtility] = useState<UtilityType>('json')
  const [jsonInput, setJsonInput] = useState('')
  const [apiUrl, setApiUrl] = useState('')
  const [apiMethod, setApiMethod] = useState('GET')
  const [apiToken, setApiToken] = useState('')
  const [apiHeaders, setApiHeaders] = useState('{}')
  const [apiBody, setApiBody] = useState('')
  const [apiResponse, setApiResponse] = useState<any>(null)
  const [apiLoading, setApiLoading] = useState(false)
  const [regexPattern, setRegexPattern] = useState('')
  const [regexText, setRegexText] = useState('')
  const [errorTrace, setErrorTrace] = useState('')
  const [sqlQuery, setSqlQuery] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [responsiveUrl, setResponsiveUrl] = useState('')
  const [responsiveWidth, setResponsiveWidth] = useState(1920)
  const [responsiveHeight, setResponsiveHeight] = useState(1080)
  const [deviceType, setDeviceType] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [mobileCheckUrl, setMobileCheckUrl] = useState('')
  const [mobileCheckResults, setMobileCheckResults] = useState<any>(null)
  const [mobileCheckLoading, setMobileCheckLoading] = useState(false)

  const formatJSON = () => {
    try {
      const parsed = JSON.parse(jsonInput)
      setJsonInput(JSON.stringify(parsed, null, 2))
    } catch (err) {
      alert('Invalid JSON')
    }
  }

  const minifyJSON = () => {
    try {
      const parsed = JSON.parse(jsonInput)
      setJsonInput(JSON.stringify(parsed))
    } catch (err) {
      alert('Invalid JSON')
    }
  }

  const testAPI = async () => {
    if (!apiUrl) return
    setApiLoading(true)
    try {
      const headers = JSON.parse(apiHeaders || '{}')
      
      // Add token to Authorization header if provided
      if (apiToken) {
        headers['Authorization'] = apiToken.startsWith('Bearer ') 
          ? apiToken 
          : `Bearer ${apiToken}`
      }
      
      const options: RequestInit = {
        method: apiMethod,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      }
      if (apiMethod !== 'GET' && apiBody) {
        options.body = apiBody
      }
      const response = await fetch(apiUrl, options)
      const data = await response.text()
      try {
        setApiResponse({
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: JSON.parse(data)
        })
      } catch {
        setApiResponse({
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: data
        })
      }
    } catch (err) {
      setApiResponse({ error: err instanceof Error ? err.message : 'Request failed' })
    } finally {
      setApiLoading(false)
    }
  }

  const testRegex = () => {
    try {
      const regex = new RegExp(regexPattern, 'g')
      const matches = regexText.match(regex)
      return matches || []
    } catch (err) {
      return []
    }
  }

  const regexMatches = testRegex()

  const searchWebsite = async () => {
    if (!websiteUrl || !searchQuery) return
    setSearchLoading(true)
    try {
      // Use a CORS proxy or backend endpoint for web scraping
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(websiteUrl)}`
      const response = await fetch(proxyUrl)
      const data = await response.json()
      
      if (data.contents) {
        const parser = new DOMParser()
        const doc = parser.parseFromString(data.contents, 'text/html')
        const textContent = doc.body.textContent || ''
        
        // Simple search implementation
        const searchLower = searchQuery.toLowerCase()
        const lines = textContent.split('\n')
        const matches = lines
          .map((line, index) => ({ line: line.trim(), index }))
          .filter(({ line }) => line.toLowerCase().includes(searchLower))
          .slice(0, 20) // Limit results
        
        setSearchResults(matches)
      }
    } catch (err) {
      setSearchResults([{ error: err instanceof Error ? err.message : 'Search failed' }])
    } finally {
      setSearchLoading(false)
    }
  }

  const checkMobileCompatibility = async () => {
    if (!mobileCheckUrl) return
    setMobileCheckLoading(true)
    try {
      // Check if URL is accessible
      const testUrl = mobileCheckUrl.startsWith('http') ? mobileCheckUrl : `https://${mobileCheckUrl}`
      const response = await fetch(testUrl, { method: 'HEAD', mode: 'no-cors' })
      
      // Get viewport meta tag and other mobile indicators
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(testUrl)}`
      const proxyResponse = await fetch(proxyUrl)
      const data = await proxyResponse.json()
      
      if (data.contents) {
        const parser = new DOMParser()
        const doc = parser.parseFromString(data.contents, 'text/html')
        
        const viewportMeta = doc.querySelector('meta[name="viewport"]')
        const hasViewport = !!viewportMeta
        const viewportContent = viewportMeta?.getAttribute('content') || ''
        
        const hasTouchIcons = !!doc.querySelector('link[rel="apple-touch-icon"]')
        const hasMobileStyles = data.contents.includes('@media') || data.contents.includes('mobile')
        const hasResponsiveDesign = viewportContent.includes('width=device-width')
        
        // Check for common mobile frameworks
        const hasBootstrap = data.contents.includes('bootstrap')
        const hasTailwind = data.contents.includes('tailwind')
        const hasMaterialUI = data.contents.includes('material-ui') || data.contents.includes('mui')
        
        setMobileCheckResults({
          url: testUrl,
          hasViewport,
          viewportContent,
          hasTouchIcons,
          hasMobileStyles,
          hasResponsiveDesign,
          frameworks: {
            bootstrap: hasBootstrap,
            tailwind: hasTailwind,
            materialUI: hasMaterialUI
          },
          mobileReady: hasViewport && hasResponsiveDesign,
          recommendations: []
        })
        
        // Generate recommendations
        const recommendations = []
        if (!hasViewport) {
          recommendations.push('Add viewport meta tag: <meta name="viewport" content="width=device-width, initial-scale=1">')
        }
        if (!hasResponsiveDesign) {
          recommendations.push('Implement responsive design with CSS media queries')
        }
        if (!hasTouchIcons) {
          recommendations.push('Add Apple touch icons for better iOS experience')
        }
        
        setMobileCheckResults(prev => prev ? { ...prev, recommendations } : null)
      }
    } catch (err) {
      setMobileCheckResults({
        error: err instanceof Error ? err.message : 'Failed to check mobile compatibility',
        url: mobileCheckUrl
      })
    } finally {
      setMobileCheckLoading(false)
    }
  }

  const getDevicePresets = (type: 'desktop' | 'tablet' | 'mobile') => {
    const presets = {
      desktop: { width: 1920, height: 1080 },
      tablet: { width: 768, height: 1024 },
      mobile: { width: 375, height: 667 }
    }
    return presets[type]
  }

  const utilities = [
    { id: 'json', label: 'JSON Formatter', icon: '📋' },
    { id: 'api', label: 'API Tester', icon: '🔌' },
    { id: 'regex', label: 'Regex Tester', icon: '🔍' },
    { id: 'error', label: 'Error Analyzer', icon: '🐛' },
    { id: 'sql', label: 'SQL Explainer', icon: '🗄️' },
    { id: 'website-search', label: 'Website Search', icon: '🌐' },
    { id: 'responsive', label: 'Responsive Checker', icon: '📱' },
    { id: 'mobile-check', label: 'Mobile/iOS Checker', icon: '📲' },
  ]

  return (
    <div className="h-full flex">
      <div className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 p-4">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 uppercase">
          Utilities
        </h3>
        <div className="space-y-1">
          {utilities.map(util => (
            <button
              key={util.id}
              onClick={() => setActiveUtility(util.id as UtilityType)}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-all ${
                activeUtility === util.id
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span>{util.icon}</span>
              <span className="text-sm">{util.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {activeUtility === 'json' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">JSON Formatter</h2>
            <div className="space-y-4">
              <div className="flex space-x-2 mb-4">
                <button
                  onClick={formatJSON}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg"
                >
                  Format
                </button>
                <button
                  onClick={minifyJSON}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg"
                >
                  Minify
                </button>
              </div>
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                className="w-full h-96 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
                placeholder='{"key": "value"}'
              />
            </div>
          </div>
        )}

        {activeUtility === 'api' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">API Tester</h2>
            <div className="space-y-4">
              <div className="flex space-x-2">
                <select
                  value={apiMethod}
                  onChange={(e) => setApiMethod(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  <option>GET</option>
                  <option>POST</option>
                  <option>PUT</option>
                  <option>DELETE</option>
                  <option>PATCH</option>
                </select>
                <input
                  type="text"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  placeholder="https://api.example.com/endpoint"
                />
                <button
                  onClick={testAPI}
                  disabled={apiLoading}
                  className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50"
                >
                  {apiLoading ? 'Testing...' : 'Test'}
                </button>
              </div>
              
              {/* Token Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Auth Token (Bearer)
                </label>
                <div className="flex space-x-2">
                  <input
                    type="password"
                    value={apiToken}
                    onChange={(e) => setApiToken(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
                    placeholder="Bearer token or API key (auto-prefixed with 'Bearer ' if needed)"
                  />
                  <button
                    onClick={() => setApiToken('')}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Clear
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Token will be automatically added as Authorization header. Include "Bearer " prefix if needed.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Headers (JSON)
                  </label>
                  <textarea
                    value={apiHeaders}
                    onChange={(e) => setApiHeaders(e.target.value)}
                    className="w-full h-32 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
                    placeholder='{"Custom-Header": "value"}'
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Additional headers. Token will be merged automatically.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Body
                  </label>
                  <textarea
                    value={apiBody}
                    onChange={(e) => setApiBody(e.target.value)}
                    className="w-full h-32 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
                    placeholder='{"key": "value"}'
                  />
                </div>
              </div>
              {apiResponse && (
                <div className="mt-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Response</h3>
                  <pre className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-x-auto text-sm text-gray-900 dark:text-gray-100 font-mono">
                    {JSON.stringify(apiResponse, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {activeUtility === 'regex' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Regex Tester</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Pattern
                </label>
                <input
                  type="text"
                  value={regexPattern}
                  onChange={(e) => setRegexPattern(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono"
                  placeholder="/pattern/flags"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Test Text
                </label>
                <textarea
                  value={regexText}
                  onChange={(e) => setRegexText(e.target.value)}
                  className="w-full h-48 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono"
                />
              </div>
              {regexMatches.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Matches ({regexMatches.length})
                  </h3>
                  <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    {regexMatches.map((match, i) => (
                      <div key={i} className="text-sm text-gray-700 dark:text-gray-300 font-mono">
                        {match}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeUtility === 'error' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Error Analyzer</h2>
            <div className="space-y-4">
              <textarea
                value={errorTrace}
                onChange={(e) => setErrorTrace(e.target.value)}
                className="w-full h-64 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
                placeholder="Paste error stack trace here..."
              />
              {errorTrace && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    Error analysis will be displayed here. This feature can be enhanced with AI-powered error explanation.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeUtility === 'sql' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">SQL Explainer</h2>
            <div className="space-y-4">
              <textarea
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                className="w-full h-48 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
                placeholder="SELECT * FROM users WHERE id = 1;"
              />
              {sqlQuery && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    SQL explanation will be displayed here. This feature can be enhanced with AI-powered query explanation.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeUtility === 'website-search' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Website Search</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Website URL
                </label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  placeholder="https://example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search Query
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && searchWebsite()}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="Enter search term..."
                  />
                  <button
                    onClick={searchWebsite}
                    disabled={searchLoading || !websiteUrl || !searchQuery}
                    className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50"
                  >
                    {searchLoading ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </div>
              {searchResults.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Results ({searchResults.length})
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {searchResults.map((result, i) => (
                      <div
                        key={i}
                        className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm text-gray-700 dark:text-gray-300"
                      >
                        {result.error ? (
                          <p className="text-red-600 dark:text-red-400">{result.error}</p>
                        ) : (
                          <p>{result.line}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeUtility === 'responsive' && (
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Responsive Design Checker</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Website URL
                  </label>
                  <input
                    type="text"
                    value={responsiveUrl}
                    onChange={(e) => setResponsiveUrl(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="https://example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Device Type
                  </label>
                  <select
                    value={deviceType}
                    onChange={(e) => {
                      const type = e.target.value as 'desktop' | 'tablet' | 'mobile'
                      setDeviceType(type)
                      const preset = getDevicePresets(type)
                      setResponsiveWidth(preset.width)
                      setResponsiveHeight(preset.height)
                    }}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="desktop">Desktop</option>
                    <option value="tablet">Tablet</option>
                    <option value="mobile">Mobile</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Width: {responsiveWidth}px
                  </label>
                  <input
                    type="range"
                    min="320"
                    max="2560"
                    value={responsiveWidth}
                    onChange={(e) => setResponsiveWidth(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Height: {responsiveHeight}px
                  </label>
                  <input
                    type="range"
                    min="480"
                    max="1440"
                    value={responsiveHeight}
                    onChange={(e) => setResponsiveHeight(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    <strong>Current Size:</strong> {responsiveWidth} × {responsiveHeight}px
                  </p>
                </div>
              </div>
              <div className="lg:col-span-2">
                <div className="border-4 border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden bg-white">
                  <div className="bg-gray-200 dark:bg-gray-800 px-4 py-2 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 font-mono">
                      {responsiveUrl || 'example.com'}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {responsiveWidth} × {responsiveHeight}
                    </div>
                  </div>
                  <div
                    className="bg-white"
                    style={{
                      width: '100%',
                      height: `${Math.min(responsiveHeight, 800)}px`,
                      overflow: 'auto',
                      border: '1px solid #e5e7eb'
                    }}
                  >
                    {responsiveUrl ? (
                      <iframe
                        src={responsiveUrl}
                        className="w-full h-full border-0"
                        style={{
                          width: `${responsiveWidth}px`,
                          height: `${responsiveHeight}px`,
                          transform: `scale(${Math.min(1, 1000 / responsiveWidth)})`,
                          transformOrigin: 'top left'
                        }}
                        title="Responsive Preview"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-600">
                        Enter a URL to preview
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeUtility === 'mobile-check' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Mobile & iOS Compatibility Checker</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Website URL
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={mobileCheckUrl}
                    onChange={(e) => setMobileCheckUrl(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="https://example.com or example.com"
                  />
                  <button
                    onClick={checkMobileCompatibility}
                    disabled={mobileCheckLoading || !mobileCheckUrl}
                    className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50"
                  >
                    {mobileCheckLoading ? 'Checking...' : 'Check'}
                  </button>
                </div>
              </div>
              
              {mobileCheckResults && (
                <div className="space-y-4">
                  <div className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Compatibility Report</h3>
                    
                    {mobileCheckResults.error ? (
                      <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="text-red-700 dark:text-red-400">{mobileCheckResults.error}</p>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Viewport Meta Tag</p>
                            <p className={`text-sm font-semibold ${mobileCheckResults.hasViewport ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                              {mobileCheckResults.hasViewport ? '✓ Present' : '✗ Missing'}
                            </p>
                          </div>
                          <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Responsive Design</p>
                            <p className={`text-sm font-semibold ${mobileCheckResults.hasResponsiveDesign ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                              {mobileCheckResults.hasResponsiveDesign ? '✓ Yes' : '✗ No'}
                            </p>
                          </div>
                          <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Touch Icons (iOS)</p>
                            <p className={`text-sm font-semibold ${mobileCheckResults.hasTouchIcons ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                              {mobileCheckResults.hasTouchIcons ? '✓ Present' : '⚠ Missing'}
                            </p>
                          </div>
                          <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Mobile Ready</p>
                            <p className={`text-sm font-semibold ${mobileCheckResults.mobileReady ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                              {mobileCheckResults.mobileReady ? '✓ Ready' : '✗ Not Ready'}
                            </p>
                          </div>
                        </div>

                        {mobileCheckResults.viewportContent && (
                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Viewport Content:</p>
                            <code className="text-xs bg-gray-100 dark:bg-gray-900 px-2 py-1 rounded text-gray-800 dark:text-gray-200">
                              {mobileCheckResults.viewportContent}
                            </code>
                          </div>
                        )}

                        {mobileCheckResults.frameworks && (
                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Detected Frameworks:</p>
                            <div className="flex space-x-2">
                              {mobileCheckResults.frameworks.bootstrap && (
                                <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded text-xs">Bootstrap</span>
                              )}
                              {mobileCheckResults.frameworks.tailwind && (
                                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs">Tailwind CSS</span>
                              )}
                              {mobileCheckResults.frameworks.materialUI && (
                                <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded text-xs">Material UI</span>
                              )}
                            </div>
                          </div>
                        )}

                        {mobileCheckResults.recommendations && mobileCheckResults.recommendations.length > 0 && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Recommendations:</p>
                            <ul className="space-y-2">
                              {mobileCheckResults.recommendations.map((rec: string, i: number) => (
                                <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start">
                                  <span className="mr-2">•</span>
                                  <span>{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

