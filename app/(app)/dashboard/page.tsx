'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { dashboardApi, okrCyclesApi, analyticsApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import {
  Users, Target, AlertCircle, TrendingUp, CheckCircle2, Clock,
  Building2, ArrowUpRight, ArrowDownRight, Minus, Star, Zap,
  Activity, ShieldCheck, Cpu, Globe, Rocket, Sparkles
} from 'lucide-react'
import { cn, formatNumber, getStatusBadgeClass } from '@/lib/utils'
import { GlassCard } from '@/components/ui/glass-card'

const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn('inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider', getStatusBadgeClass(status))}>
    {status.replace('_', ' ')}
  </span>
)

function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'indigo' }: any) {
  const colors: any = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    violet: 'bg-violet-50 text-violet-600 border-violet-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  }

  return (
    <GlassCard className="group">
      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{title}</p>
          <div className="flex items-baseline gap-2 mt-2">
             <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">
               {value}
             </p>
             {trend !== undefined && (
               <div className={cn('flex items-center gap-0.5 text-[10px] font-black', trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-rose-400' : 'text-slate-500')}>
                 {trend > 0 ? <ArrowUpRight className="w-3 h-3" /> : trend < 0 ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                 {Math.abs(trend)}%
               </div>
             )}
          </div>
          {subtitle && (
            <div className="text-[10px] font-medium text-slate-500 mt-3 flex items-center gap-1.5">
               <div className={cn("w-1.5 h-1.5 rounded-full", colors[color].split(' ')[1].replace('text-', 'bg-'))} />
               {subtitle}
            </div>
          )}
        </div>
        <div className={cn('w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 transition-colors', colors[color])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </GlassCard>
  )
}

const COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e']

export default function DashboardPage() {
  const { user } = useAuthStore()
  const roles = user?.roles || []
  const isAdmin = roles.includes('CLIENT_ADMIN')
  const isCLevel = roles.includes('CEO') || roles.includes('CXO')
  const [dateRange, setDateRange] = useState('')

  const getDates = (range: string) => {
    const today = new Date()
    let start = new Date()
    start.setHours(0,0,0,0)
    
    if (range === 'today') { /* already set */ }
    else if (range === 'week') { start.setDate(today.getDate() - today.getDay()) }
    else if (range === 'month') { start.setDate(1) }
    else if (range === 'last_month') {
      start.setMonth(today.getMonth() - 1, 1)
      const end = new Date(today.getFullYear(), today.getMonth(), 0)
      return { startDate: start.toISOString(), endDate: end.toISOString() }
    }
    else if (range === 'ytd') { start.setMonth(0, 1) }
    else return {}
    return { startDate: start.toISOString(), endDate: new Date().toISOString() }
  }

  const { startDate, endDate } = getDates(dateRange)

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard', startDate, endDate],
    queryFn: () => dashboardApi.get({ startDate, endDate }).then(r => r.data.data),
  })

  const { data: hrmsAnalytics } = useQuery({
    queryKey: ['hrms-analytics'],
    queryFn: () => analyticsApi.hrmsOverview().then(r => r.data.data),
  })
  
  const [statOrder, setStatOrder] = useState(['employees', 'units', 'teams', 'leaders'])

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-40 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Header Section */}
      <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm">
        
        <div className="relative z-10 p-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex-1 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
              <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Cloud Active</span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
              Welcome back, <br />
              <span className="text-primary">{user?.firstName} {user?.lastName}</span>
            </h1>
            
            <p className="text-slate-500 text-base max-w-xl font-medium">
              {isAdmin 
                ? `System overview for ${hrmsAnalytics?.total || 0} active members. Enterprise environment is stable.`
                : isCLevel
                  ? `High-level performance metrics are currently stable. Reviewing departmental progress.`
                  : `Your personal dashboard is synchronized. Check your latest tasks and team updates below.`
              }
            </p>
          </div>

          <div className="flex items-center gap-6">
             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
               <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600">
                 <ShieldCheck className="w-5 h-5" />
               </div>
               <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Access</div>
                  <div className="text-sm font-bold text-slate-900">{isAdmin ? 'ADMIN' : 'STANDARD'}</div>
               </div>
             </div>
             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
               <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600">
                 <Cpu className="w-5 h-5" />
               </div>
               <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Workforce</div>
                  <div className="text-sm font-bold text-slate-900">{hrmsAnalytics?.total || 0}</div>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard
            title="Org Units"
            value={formatNumber(hrmsAnalytics?.totalOrgUnits || hrmsAnalytics?.totalUnits || 0)}
            subtitle="Divisions, departments & teams"
            icon={Building2} color="indigo" trend={0}
          />
          <StatCard
            title="Total Employees"
            value={formatNumber(hrmsAnalytics?.total || 0)}
            subtitle={`${formatNumber(hrmsAnalytics?.active || 0)} active`}
            icon={Users} color="emerald" trend={0}
          />
          <StatCard
            title="Leadership Team"
            value={formatNumber(hrmsAnalytics?.leadershipTeamCount || 0)}
            subtitle="Direct reports to CEO"
            icon={Rocket} color="amber" trend={0}
          />
          <StatCard
            title="CXOs"
            value={formatNumber(hrmsAnalytics?.cxoCount || 0)}
            subtitle="Executive leadership"
            icon={Star} color="violet" trend={0}
          />
          <StatCard
            title="Movement (This Month)"
            value={`${formatNumber(hrmsAnalytics?.movement?.hiredThisMonth || 0)} / ${formatNumber(hrmsAnalytics?.movement?.leftThisMonth || 0)}`}
            subtitle="Hired / Left"
            icon={AlertCircle} color="rose" trend={0}
          />
        </div>
      )}

      {/* Main Visuals - simplified, no charts for better performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GlassCard className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Workforce Overview
            </h3>
          </div>
          <div className="space-y-3 text-sm text-slate-600">
            <p>
              <span className="font-semibold text-slate-900">
                {formatNumber(hrmsAnalytics?.total || 0)} employees
              </span>{' '}
              in the organization, with{' '}
              <span className="font-semibold text-emerald-600">
                {formatNumber(hrmsAnalytics?.active || 0)} active
              </span>{' '}
              profiles.
            </p>
            <p>
              Departments:{" "}
              <span className="font-semibold">
                {formatNumber(hrmsAnalytics?.totalUnits || 0)}
              </span>, Teams:{" "}
              <span className="font-semibold">
                {formatNumber(hrmsAnalytics?.totalTeams || 0)}
              </span>.
            </p>
            <p className="text-xs text-slate-500">
              Detailed trend and distribution charts can be added later if needed; current view is
              optimized for speed and clarity.
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Role Summary
            </h3>
          </div>
          <div className="space-y-3 text-sm text-slate-600">
            <p>
              Leadership roles:{' '}
              <span className="font-semibold">
                {formatNumber(hrmsAnalytics?.leadershipCount || 0)}
              </span>
              .
            </p>
            <p className="text-xs text-slate-500">
              This view focuses on key numbers instead of heavy visualizations to keep the dashboard
              fast and easy to read.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Recent Joiners */}
      {isAdmin && hrmsAnalytics?.recentJoiners?.length > 0 && (
        <GlassCard className="p-8">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" />
                Recent Joiners
              </h3>
              <div className="text-[10px] font-bold text-primary border border-primary/20 px-2 py-0.5 rounded-full bg-primary/5">
                New Arrivals
              </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {hrmsAnalytics.recentJoiners.slice(0, 4).map((rj: any) => (
                <div 
                  key={rj.id} 
                  className="relative p-6 rounded-2xl bg-slate-50 border border-slate-100 transition-all hover:bg-white hover:shadow-md group"
                >
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="relative w-16 h-16 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xl font-bold text-slate-400 group-hover:border-primary transition-colors overflow-hidden">
                      {rj.avatar ? <img src={rj.avatar} className="w-full h-full object-cover" /> : rj.firstName?.[0]}
                    </div>
                    
                    <div>
                      <div className="text-sm font-bold text-slate-900">{rj.firstName} {rj.lastName}</div>
                      <div className="text-[10px] font-semibold text-primary uppercase mt-0.5 tracking-wider">{rj.department?.name || 'CORE OPS'}</div>
                    </div>

                    <div className="w-full h-px bg-slate-200" />
                    
                    <div className="text-[9px] font-medium text-slate-400 uppercase">
                      Joined {new Date(rj.dateOfJoining).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              ))}
           </div>
        </GlassCard>
      )}
    </div>
  )
}

function Award(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" />
      <circle cx="12" cy="8" r="6" />
    </svg>
  )
}

