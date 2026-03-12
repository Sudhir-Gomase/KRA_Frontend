import { useQuery } from '@tanstack/react-query'
import { analyticsApi, okrCyclesApi, departmentsApi } from '@/lib/api'
import { BarChart3, TrendingUp, Building2, Users, Target, Star, Activity, Shield, Cpu, Zap, Globe } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ScatterChart, Scatter, Cell, PieChart, Pie, Legend
} from 'recharts'
import { cn, formatNumber } from '@/lib/utils'
import { useAppStore } from '@/lib/store'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#ec4899', '#14b8a6']

export default function PerformanceInsightVector() {
  const { activeCycleId } = useAppStore()
  const [selectedCycle, setSelectedCycle] = useState(activeCycleId || '')

  const { data: cycles } = useQuery({
    queryKey: ['okr-cycles'],
    queryFn: () => okrCyclesApi.list().then(r => r.data.data),
  })

  useEffect(() => {
    if (!selectedCycle && Array.isArray(cycles) && cycles.length > 0) {
      setSelectedCycle(cycles[0].id)
    }
  }, [cycles, selectedCycle])

  const cycleId = selectedCycle || (Array.isArray(cycles) && cycles[0]?.id) || ''

  const { data: overview } = useQuery({
    queryKey: ['analytics-overview', cycleId],
    queryFn: () => analyticsApi.okrOverview(cycleId!).then(r => r.data.data),
    enabled: !!cycleId
  })

  const { data: deptData } = useQuery({
    queryKey: ['analytics-departments', cycleId],
    queryFn: () => analyticsApi.departments(cycleId!).then(r => r.data.data),
    enabled: !!cycleId
  })

  const { data: hrmsData } = useQuery({
    queryKey: ['hrms-analytics'],
    queryFn: () => analyticsApi.hrmsOverview().then(r => r.data.data)
  })

  const deptBarData = (deptData || []).map((d: any) => ({
    name: d.name.length > 12 ? d.name.substring(0, 12) + '...' : d.name,
    fullName: d.name,
    progress: d.avgProgress,
    objectives: d.totalObjectives
  }))

  const levelData = Object.entries(overview?.levelBreakdown || {}).map(([level, data]: any) => ({
    level,
    avgProgress: Math.round(data.progresses?.reduce((a: number, b: number) => a + b, 0) / Math.max(data.progresses?.length, 1)),
    count: data.count
  }))

  const genderData = (hrmsData?.genderBreakdown || []).map((g: any) => ({
    name: g.gender || 'Not specified',
    value: g._count._all
  }))

  return (
    <div className="space-y-10 pb-12">
      {/* Analytics Header */}
      <div className="flex items-center justify-between flex-wrap gap-6 pb-10 border-b border-white/5 relative">
        <div className="absolute -left-10 top-0 bottom-0 w-1.5 bg-gradient-to-b from-indigo-500 to-cyan-500 rounded-full shadow-[0_0_20px_rgba(99,102,241,0.4)]" />
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-4">
            Insight Vector
            <Activity className="w-8 h-8 text-cyan-400 animate-pulse" />
          </h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-3">
            <Cpu className="w-3.5 h-3.5 text-indigo-500/60" /> Deep Neural <span className="text-white italic">Performance Metrics</span>
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-[22px] border border-white/10 backdrop-blur-3xl">
           <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-4">Active Cycle</span>
           <select
             value={selectedCycle}
             onChange={e => setSelectedCycle(e.target.value)}
             className="px-6 py-3 rounded-xl bg-[#0a0a14] border border-white/5 text-[11px] font-black text-white uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all appearance-none cursor-pointer min-w-[200px]"
           >
             {cycles?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
           </select>
        </div>
      </div>

      {/* Primary KPI Mesh */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Entities', value: formatNumber(hrmsData?.total), icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'Efficiency Delta', value: `${Math.round(overview?.summary?.avgProgress || 0)}%`, icon: TrendingUp, color: 'text-violet-400', bg: 'bg-violet-500/10' },
          { label: 'Objective Nodes', value: formatNumber(overview?.summary?.totalObjectives), icon: Target, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
          { label: 'Aligned Vectors', value: formatNumber(overview?.summary?.completedObjectives), icon: Star, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        ].map((kpi, idx) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            key={kpi.label} 
          >
             <GlassCard className="p-8 flex items-center gap-6 group hover:bg-white/[0.03] hover:border-white/10 transition-all duration-500">
               <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-500', kpi.bg)}>
                 <kpi.icon className={cn('w-8 h-8', kpi.color)} />
               </div>
               <div>
                 <div className="text-3xl font-black text-white tracking-tighter tabular-nums">{kpi.value}</div>
                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1 group-hover:text-indigo-400 transition-colors">{kpi.label}</div>
               </div>
             </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Row 1: Structural Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GlassCard className="p-10 !rounded-[40px] border-white/5 bg-[#0a0a14]/40 h-[450px]">
          <div className="flex items-center justify-between mb-8">
             <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
               <Building2 className="w-5 h-5 text-indigo-500" />
               Matrix Node Performance
             </h3>
             <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <Shield className="w-4 h-4 text-slate-600" />
             </div>
          </div>
          {deptBarData.length > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptBarData} barSize={24}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8} />
                       <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 900, fill: '#475569' }} axisLine={false} tickLine={false} dy={10} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 9, fontWeight: 900, fill: '#475569' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a0a14', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                    itemStyle={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', color: '#fff' }}
                    labelStyle={{ fontSize: '10px', color: '#6366f1', marginBottom: '8px', fontWeight: 900 }}
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                    formatter={(value: any) => [`${value}%`, 'Synchronization']}
                    labelFormatter={(label: any, payload: any) => payload?.[0]?.payload?.fullName || label}
                  />
                  <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
                    {deptBarData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex flex-col items-center justify-center gap-4 text-slate-600">
               <Globe className="w-12 h-12 opacity-20" />
               <p className="text-[10px] font-black uppercase tracking-widest">No structural data found</p>
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-10 !rounded-[40px] border-white/5 bg-[#0a0a14]/40 h-[450px]">
          <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
            <Users className="w-5 h-5 text-violet-500" />
            Hierarchy Tier Alignment
          </h3>
          {levelData.length > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={levelData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="level" tick={{ fontSize: 10, fontWeight: 900, fill: '#475569' }} />
                  <PolarRadiusAxis domain={[0, 100]} axisLine={false} tick={false} />
                  <Radar name="Alignment" dataKey="avgProgress" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a14', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}
                    itemStyle={{ fontSize: '11px', fontWeight: 900, color: '#fff' }}
                    formatter={(v: any) => [`${v}%`]} 
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex flex-col items-center justify-center gap-4 text-slate-600">
               <Activity className="w-12 h-12 opacity-20" />
               <p className="text-[10px] font-black uppercase tracking-widest">No tier metrics detected</p>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Row 2: Distribution Mesh */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <GlassCard className="p-10 !rounded-[40px] border-white/5 bg-[#0a0a14]/40">
          <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
            <Globe className="w-5 h-5 text-cyan-500" />
            Entity Distribution
          </h3>
          {genderData.length > 0 ? (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={genderData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={8} dataKey="value" stroke="none">
                    {genderData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a14', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}
                    itemStyle={{ fontSize: '11px', fontWeight: 900, color: '#fff' }}
                  />
                  <Legend iconType="circle" iconSize={8} formatter={(val) => <span className="text-[10px] font-black text-slate-500 uppercase ml-2 tracking-widest">{val}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-slate-600">
               <p className="text-[10px] font-black uppercase tracking-widest">Awaiting sector metrics</p>
            </div>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-2 p-10 !rounded-[40px] border-white/5 bg-[#0a0a14]/40">
          <div className="flex items-center justify-between mb-8">
             <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
               <Target className="w-5 h-5 text-emerald-500" />
               Protocol Status Overview
             </h3>
             <div className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-400 uppercase tracking-widest">
               Real-time Drift
             </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
             <div className="space-y-6">
               {Object.entries(overview?.statusBreakdown || {}).map(([status, count]: any, i) => {
                 const total = overview?.summary?.totalObjectives || 1
                 const pct = Math.round((count / total) * 100)
                 const colors = ['bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-gray-400', 'bg-indigo-500']
                 const textColors = ['text-emerald-400', 'text-amber-400', 'text-rose-400', 'text-slate-400', 'text-indigo-400']
                 return (
                   <div key={status} className="group/item">
                     <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
                       <span className="text-slate-500 group-hover/item:text-white transition-colors">{status.replace(/_/g, ' ')}</span>
                       <span className={cn('tabular-nums', textColors[i % textColors.length])}>{count} <span className="text-slate-700 mx-1">•</span> {pct}%</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: `${pct}%` }}
                         transition={{ duration: 1.5, ease: 'easeOut' }}
                         className={cn('h-full shadow-[0_0_10px_rgba(0,0,0,0.5)]', colors[i % colors.length])}
                       />
                     </div>
                   </div>
                 )
               })}
             </div>

             <div className="bg-[#06060c] rounded-3xl p-6 border border-white/5 relative overflow-hidden group/joiners">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover/joiners:opacity-100 transition-opacity duration-700" />
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center justify-between">
                   Latest Initialization
                   <Zap className="w-3.5 h-3.5 text-amber-500" />
                </h4>
                <div className="space-y-4 relative z-10">
                   {hrmsData?.recentJoiners?.length > 0 ? hrmsData.recentJoiners.slice(0, 5).map((emp: any) => (
                      <div key={emp.id} className="flex items-center gap-4 group/entry">
                         <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/10 border border-white/5 flex items-center justify-center text-white text-[10px] font-black shadow-inner group-hover/entry:scale-110 transition-transform">
                            {emp.firstName?.[0]}{emp.lastName?.[0]}
                         </div>
                         <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-black text-white uppercase truncate tracking-tight">{emp.firstName} {emp.lastName}</p>
                            <p className="text-[9px] text-slate-500 font-bold uppercase truncate tracking-widest mt-0.5">{emp.department?.name}</p>
                         </div>
                      </div>
                   )) : (
                      <div className="py-10 text-center text-slate-700">
                         <Activity className="w-8 h-8 mx-auto opacity-10 mb-2" />
                         <p className="text-[9px] font-black uppercase tracking-widest">No recent init</p>
                      </div>
                   )}
                </div>
             </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

