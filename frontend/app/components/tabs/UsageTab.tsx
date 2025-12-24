'use client'

import { useState, useEffect } from 'react'

interface UsageData {
  date: string
  requests: number
  tokens: number
  cost: number
  provider: string
}

export default function UsageTab() {
  const [usageData, setUsageData] = useState<UsageData[]>([])
  const [totalCost, setTotalCost] = useState(0)
  const [totalRequests, setTotalRequests] = useState(0)
  const [totalTokens, setTotalTokens] = useState(0)

  useEffect(() => {
    loadUsageData()
  }, [])

  const loadUsageData = () => {
    // Load from localStorage (in production, this would come from backend)
    const saved = localStorage.getItem('usageData')
    if (saved) {
      const data = JSON.parse(saved)
      setUsageData(data)
      calculateTotals(data)
    }
  }

  const calculateTotals = (data: UsageData[]) => {
    const cost = data.reduce((sum, item) => sum + item.cost, 0)
    const requests = data.reduce((sum, item) => sum + item.requests, 0)
    const tokens = data.reduce((sum, item) => sum + item.tokens, 0)
    setTotalCost(cost)
    setTotalRequests(requests)
    setTotalTokens(tokens)
  }

  return (
    <div className="h-full p-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Usage & Costs</h2>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Total Requests</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalRequests.toLocaleString()}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Total Tokens</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalTokens.toLocaleString()}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Total Cost</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">${totalCost.toFixed(4)}</p>
          </div>
        </div>

        {/* Usage Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Provider
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Requests
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Tokens
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Cost
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {usageData.length > 0 ? (
                  usageData.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {item.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {item.provider}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {item.requests}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {item.tokens.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        ${item.cost.toFixed(4)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="text-6xl mb-4">📊</div>
                      <p className="text-gray-500 dark:text-gray-400">No usage data yet</p>
                      <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                        Usage data will appear here as you use the platform
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

