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
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { motion, Reorder, AnimatePresence } from 'framer-motion'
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

function ProgressRing({ progress }: { progress: number }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (progress / 100) * circumference
  
  const color = progress >= 70 ? '#10b981' : progress >= 40 ? '#3b82f6' : progress >= 20 ? '#f59e0b' : '#ef4444'

  return (
    <div className="relative w-28 h-28 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="8" />
        <motion.circle
          cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-xl font-bold text-slate-900">{Math.round(progress)}%</div>
        <div className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Stability</div>
      </div>
    </div>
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
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm"
      >
        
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
      </motion.div>

      {/* Stats Grid */}
      <Reorder.Group 
        axis="x" 
        values={statOrder} 
        onReorder={setStatOrder} 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {statOrder.map((key) => {
          if (isAdmin) {
            if (key === 'employees') return (
              <Reorder.Item key="employees" value="employees">
                <StatCard
                  title="Total Workforce"
                  value={formatNumber(hrmsAnalytics?.total)}
                  subtitle={`${formatNumber(hrmsAnalytics?.active || 0)} active members`}
                  icon={Users} color="indigo" trend={12}
                />
              </Reorder.Item>
            )
            if (key === 'units') return (
              <Reorder.Item key="units" value="units">
                <StatCard
                  title="Departments"
                  value={formatNumber(hrmsAnalytics?.totalUnits || 0)}
                  subtitle="Enterprise structure"
                  icon={Globe} color="cyan" trend={4}
                />
              </Reorder.Item>
            )
            if (key === 'teams') return (
              <Reorder.Item key="teams" value="teams">
                <StatCard
                  title="Active Teams"
                  value={formatNumber(hrmsAnalytics?.totalTeams || 0)}
                  subtitle="Project groups"
                  icon={Target} color="emerald" trend={-2}
                />
              </Reorder.Item>
            )
            if (key === 'leaders') return (
              <Reorder.Item key="leaders" value="leaders">
                <StatCard
                  title="Leadership"
                  value={formatNumber(hrmsAnalytics?.leadershipCount || 0)}
                  subtitle="Management team"
                  icon={Rocket} color="amber" trend={8}
                />
              </Reorder.Item>
            )
          } 
          return null
        })}
      </Reorder.Group>

      {/* Main Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Growth Analytics */}
        <GlassCard className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Personnel Growth
            </h3>
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <div className="w-2 h-2 rounded-full bg-slate-200" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={hrmsAnalytics?.charts?.employeeGrowth || []} margin={{ left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorInd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} dy={10} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} dx={-10} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }} 
              />
              <Area type="monotone" dataKey="added" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorInd)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Distribution */}
        <GlassCard className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Role Distribution
            </h3>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-10 min-h-[300px]">
            <div className="w-full md:w-1/2 h-[300px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={hrmsAnalytics?.charts?.positionDistribution || []} 
                    cx="50%" cy="50%" 
                    innerRadius={75} outerRadius={110} 
                    paddingAngle={4} dataKey="value"
                    stroke="none"
                  >
                    {(hrmsAnalytics?.charts?.positionDistribution || []).map((_: any, index: number) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                 <div className="text-3xl font-bold text-slate-900">{hrmsAnalytics?.total || 0}</div>
                 <div className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Total Staff</div>
              </div>
            </div>
            
            <div className="flex-1 w-full max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
               {(hrmsAnalytics?.charts?.positionDistribution || [])
                  .sort((a:any, b:any) => b.value - a.value)
                  .map((pos: any, idx: number) => (
                  <div 
                    key={pos.name} 
                    className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-[11px] font-medium text-slate-600 group-hover:text-slate-900 transition-colors capitalize">{pos.name}</span>
                    </div>
                    <span className="text-[11px] font-bold tabular-nums text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">{pos.value}</span>
                  </div>
                ))}
            </div>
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

