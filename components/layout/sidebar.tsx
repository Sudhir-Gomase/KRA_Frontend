'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard, Users, Building2, Briefcase,
  Award, Megaphone, Settings, ChevronLeft, ChevronRight,
  BarChart3, Zap, ShieldCheck
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore, useAppStore } from '@/lib/store'

const hrmsNav = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Employee Directory', href: '/hrms/employees', icon: Users },
  { label: 'Org Hierarchy', href: '/hrms/org-chart', icon: Building2 },
  { label: 'Positions', href: '/hrms/positions', icon: Briefcase },
  { label: 'Announcements', href: '/hrms/announcements', icon: Megaphone },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Access Control', href: '/access-control', icon: ShieldCheck },
  { label: 'Admin Center', href: '/dashboard', icon: Award },
]

function NavItem({ item, collapsed }: { item: any; collapsed: boolean }) {
  const pathname = usePathname()
  const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
  const Icon = item.icon

  return (
    <Link href={item.href}>
      <div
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
      </div>
    </Link>
  )
}

export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const { user } = useAuthStore()
  const collapsed = !sidebarOpen

  return (
    <>
      {sidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm z-30 lg:hidden"
            onClick={toggleSidebar}
          />
        )}

      <aside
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
            <div className="overflow-hidden">
              <div className="font-bold text-base tracking-tight text-slate-900">
                Nexus OS
              </div>
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Enterprise Suite
              </div>
            </div>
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
            <NavItem item={{ label: 'Settings', href: '/settings', icon: Settings }} collapsed={collapsed} />
          </div>
        </div>

        <div className="p-4 border-t border-slate-100">
          <div 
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
          </div>
        </div>

        <button
          onClick={toggleSidebar}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary shadow-sm z-50 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>
    </>
  )
}


