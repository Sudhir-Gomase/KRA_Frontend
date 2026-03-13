'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, useAppStore } from '@/lib/store'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { cn } from '@/lib/utils'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  const { sidebarOpen } = useAppStore()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [hasStoredSession, setHasStoredSession] = useState<boolean | null>(null)

  // LocalStorage से persisted session पढ़ना (refresh पर login से बचाने के लिए)
  useEffect(() => {
    setMounted(true)
    if (typeof window === 'undefined') return
    try {
      const raw = window.localStorage.getItem('auth-storage')
      if (!raw) {
        setHasStoredSession(false)
        return
      }
      const parsed = JSON.parse(raw)
      const token = parsed?.state?.token
      setHasStoredSession(!!token)
    } catch {
      setHasStoredSession(false)
    }
  }, [])

  // सिर्फ तब /login पर भेजें जब कोई stored token न हो और user भी authenticated न हो
  useEffect(() => {
    if (!mounted || hasStoredSession === null) return
    if (!isAuthenticated && !hasStoredSession) {
      router.push('/login')
    }
  }, [mounted, hasStoredSession, isAuthenticated, router])

  // Store hydrate होने तक loader, लेकिन redirect नहीं
  if (
    !mounted ||
    hasStoredSession === null ||
    (hasStoredSession && !isAuthenticated)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 animate-pulse" />
          <p className="text-muted-foreground text-sm animate-pulse">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div
        className={cn(
          'flex-1 flex flex-col min-h-screen transition-all duration-300',
          sidebarOpen ? 'lg:ml-[260px]' : 'lg:ml-[72px]'
        )}
      >
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-[1600px] mx-auto animate-in">{children}</div>
        </main>
      </div>
    </div>
  )
}
