'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, Building2, Briefcase, GitBranch,
  Target, ListTodo, Award, Megaphone, Settings, ChevronLeft, ChevronRight,
  TrendingUp, BarChart3, Waves, Radio, Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore, useAppStore } from '@/lib/store'

const hrmsNav = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Employees', href: '/hrms/employees', icon: Users },
  { label: 'Departments', href: '/hrms/departments', icon: Building2 },
  { label: 'Positions', href: '/hrms/positions', icon: Briefcase },
  { label: 'Org Chart', href: '/hrms/org-chart', icon: Award },
  { label: 'Announcements', href: '/hrms/announcements', icon: Megaphone },
  { label: 'Appraisals', href: '/hrms/appraisals', icon: Award },
]

const performanceNav = [
  { label: 'Performance', href: '/performance', icon: TrendingUp },
  { label: 'Objectives', href: '/performance/objectives', icon: Target },
  { label: 'Key Results', href: '/performance/key-results', icon: Award },
  { label: 'Blockers', href: '/performance/blockers', icon: Radio },
  { label: 'Analytics', href: '/performance/analytics', icon: BarChart3 },
  { label: 'Tasks', href: '/performance/tasks', icon: ListTodo },
  { label: 'Check-ins', href: '/performance/checkins', icon: Waves },
  { label: 'Action Plans', href: '/performance/action-plans', icon: GitBranch },
]

function NavItem({ item, collapsed }: { item: any; collapsed: boolean }) {
  const pathname = usePathname()
  const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
  const Icon = item.icon

  return (
    <Link href={item.href}>
      <motion.div
        whileTap={{ scale: 0.98 }}
        className={cn(
          'relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group mb-1',
          isActive 
            ? 'text-primary bg-primary/5 border border-primary/10 shadow-sm' 
            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100',
          collapsed && 'justify-center px-2'
        )}
      >
        <Icon className={cn(
          'w-4.5 h-4.5 shrink-0 transition-colors',
          isActive ? 'text-primary' : 'group-hover:text-slate-900'
        )} />
        
        {!collapsed && (
          <span className="truncate">{item.label}</span>
        )}
      </motion.div>
    </Link>
  )
}

export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const { user } = useAuthStore()
  const collapsed = !sidebarOpen

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm z-30 lg:hidden"
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 260 : 80 }}
        className={cn(
          'fixed top-0 left-0 h-full z-40 flex flex-col transition-all duration-300',
          'bg-white/80 backdrop-blur-xl border-r border-slate-200 shadow-sm',
          'hidden lg:flex'
        )}
      >
        <div className={cn(
          'flex items-center gap-3 px-6 h-20 shrink-0 border-b border-slate-100',
          collapsed && 'justify-center px-2'
        )}>
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          
          {!collapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              className="overflow-hidden"
            >
              <div className="font-bold text-base tracking-tight text-slate-900">
                Nexus OS
              </div>
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Enterprise Suite
              </div>
            </motion.div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-hide">
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Main Menu</span>
              </div>
            )}
            {hrmsNav.map((item) => (
              <NavItem key={item.href} item={item} collapsed={collapsed} />
            ))}
          </div>

          <div className="space-y-1">
            {!collapsed && (
              <div className="px-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Performance</span>
              </div>
            )}
            {performanceNav.map((item) => (
              <NavItem key={item.href} item={item} collapsed={collapsed} />
            ))}
          </div>

          <div className="space-y-1">
            <NavItem item={{ label: 'Settings', href: '/settings', icon: Settings }} collapsed={collapsed} />
          </div>
        </div>

        <div className="p-4 border-t border-slate-100">
          <motion.div 
            layout
            className={cn(
              "flex items-center gap-3 p-2 rounded-xl bg-slate-50 border border-slate-100",
              collapsed && "justify-center"
            )}
          >
            <div className="w-9 h-9 rounded-lg bg-slate-200 flex items-center justify-center text-slate-700 text-sm font-bold border border-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="text-[10px] font-medium text-slate-500 truncate uppercase">
                  {user?.roles?.[0]?.replace('_', ' ')}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        <button
          onClick={toggleSidebar}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary shadow-sm z-50 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </motion.aside>
    </>
  )
}


