'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '../components/DashboardLayout'
import AIChatTab from '../components/tabs/AIChatTab'
import PromptLabTab from '../components/tabs/PromptLabTab'
import ProjectGeneratorTab from '../components/tabs/ProjectGeneratorTab'
import ModelsTab from '../components/tabs/ModelsTab'
import DevUtilitiesTab from '../components/tabs/DevUtilitiesTab'
import FileAnalyzerTab from '../components/tabs/FileAnalyzerTab'
import UsageTab from '../components/tabs/UsageTab'

export default function DashboardPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('chat')
  const router = useRouter()

  useEffect(() => {
    const email = localStorage.getItem('userEmail')
    if (!email) {
      router.push('/login')
    } else {
      setUserEmail(email)
      // Restore last active tab
      const lastTab = localStorage.getItem('lastActiveTab')
      if (lastTab) {
        setActiveTab(lastTab)
      }
    }
  }, [router])

  useEffect(() => {
    if (activeTab) {
      localStorage.setItem('lastActiveTab', activeTab)
    }
  }, [activeTab])

  if (!userEmail) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'chat':
        return <AIChatTab />
      case 'prompt-lab':
        return <PromptLabTab />
      case 'project-generator':
        return <ProjectGeneratorTab />
      case 'models':
        return <ModelsTab />
      case 'utilities':
        return <DevUtilitiesTab />
      case 'file-analyzer':
        return <FileAnalyzerTab />
      case 'usage':
        return <UsageTab />
      default:
        return <AIChatTab />
    }
  }

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderTabContent()}
    </DashboardLayout>
  )
}
