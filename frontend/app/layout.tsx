import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from './contexts/ThemeContext'
import { LanguageProvider } from './contexts/LanguageContext'
import ThemeScript from './components/ThemeScript'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DevMind - AI Developer Platform',
  description: 'All-in-one AI workspace for developers - Chat, Prompt Lab, Models, Utilities, and more',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
          <html lang="en" suppressHydrationWarning>
            <body className={inter.className} suppressHydrationWarning>
              <ThemeScript />
              <ThemeProvider>
                <LanguageProvider>
                  {children}
                </LanguageProvider>
              </ThemeProvider>
            </body>
          </html>
  )
}

