'use client'

import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Moon, Sun, Bell, Search, Menu, LogOut, User, Settings, ChevronDown, Building2 } from 'lucide-react'
import { useAuthStore, useAppStore } from '@/lib/store'
import { authApi } from '@/lib/api'
import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import Link from 'next/link'

export function Header() {
  const { theme, setTheme } = useTheme()
  const { user, clearAuth } = useAuthStore()
  const { toggleSidebar } = useAppStore()
  const router = useRouter()
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {}
    clearAuth()
    router.push('/login')
    toast.success('Logged out successfully')
  }

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-8 flex items-center justify-between gap-6">
      {/* Left */}
      <div className="flex items-center gap-6 relative z-10">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-900 transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className="relative hidden md:flex items-center group">
          <Search className="absolute left-4 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors pointer-events-none z-10" />
          <input
            placeholder="Search..."
            className="pl-11 pr-12 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 w-72 lg:w-96 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
          />
          <div className="absolute right-4 flex items-center gap-1 z-10 pointer-events-none">
            <kbd className="text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded px-1.5 py-0.5">⌘K</kbd>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3 relative z-10">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2.5 rounded-xl text-slate-500 hover:text-primary hover:bg-slate-100 transition-all"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <Link href="/notifications" className="p-2.5 rounded-xl text-slate-500 hover:text-primary hover:bg-slate-100 transition-all block">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-primary border-2 border-white" />
          </Link>
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 pl-1.5 pr-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-all bg-white"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 text-xs font-bold">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                {user?.firstName}
              </div>
              <div className="text-[10px] font-medium text-slate-400 uppercase">
                {user?.roles?.[0]?.replace('_', ' ')}
              </div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                className="absolute right-0 top-full mt-2 w-60 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5"
              >
                <div className="px-3 py-3 mb-1 border-b border-slate-100">
                  <div className="font-semibold text-slate-900 text-sm">{user?.firstName} {user?.lastName}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{user?.email}</div>
                </div>
                
                <div className="space-y-0.5">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                    onClick={() => setProfileOpen(false)}
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    My Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                    onClick={() => setProfileOpen(false)}
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-600 hover:bg-rose-50 transition-colors mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}


