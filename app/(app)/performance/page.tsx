import { useQuery } from '@tanstack/react-query'
import { okrCyclesApi } from '@/lib/api'
import { TrendingUp, Target, Plus, BarChart3, Users, Zap, Shield, Sparkles, Activity, Clock } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

export default function PerformanceOverview() {
  const { data: cycles, isLoading } = useQuery({
    queryKey: ['okr-cycles'],
    queryFn: () => okrCyclesApi.list().then(r => r.data.data),
  })
 
  const activeCycle = cycles?.find((c: any) => c.status === 'ACTIVE') || cycles?.[0]

  const quickLinks = [
    { label: 'OBJECTIVES', href: '/performance/objectives', icon: Target, color: 'text-primary', bg: 'bg-primary/5', desc: 'Strategy & Growth' },
    { label: 'TASKS', href: '/performance/tasks', icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50', desc: 'Daily Execution' },
    { label: 'ANALYTICS', href: '/performance/analytics', icon: BarChart3, color: 'text-emerald-600', bg: 'bg-emerald-50', desc: 'Performance Data' },
  ]

  return (
    <div className="space-y-10 pb-12">
      <div className="relative rounded-3xl bg-white border border-slate-200 p-10 shadow-sm overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4">
             <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 w-fit">
                <TrendingUp className="w-3.5 h-3.5 text-primary" />
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Performance Strategy</span>
             </div>
             <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
               Strategy & <span className="text-primary italic">Performance</span> Dashboard
             </h1>
             <p className="text-slate-500 max-w-xl font-medium text-base">
               Track organizational objectives, monitor key results in real-time, and align your team&apos;s performance with core strategic goals.
             </p>
          </div>
          
          <div className="flex flex-col gap-4">
             <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 group transition-all duration-300">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                   <Shield className="w-3 h-3 text-slate-400" /> Administrative Access
                </p>
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                      <Sparkles className="w-6 h-6 text-primary" />
                   </div>
                   <div>
                      <p className="text-xs font-bold text-slate-900 uppercase">System Administrator</p>
                      <p className="text-[9px] text-emerald-600 font-bold uppercase mt-0.5 tracking-wider">Access Level: Full</p>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {activeCycle && (
          <div 
             className="mt-8 inline-flex items-center gap-3 bg-primary/5 border border-primary/10 rounded-xl px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-primary shadow-sm"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Current Cycle: <span className="text-slate-900 ml-1">{activeCycle.name}</span> <span className="text-primary/60 ml-1">({activeCycle.year} Q{activeCycle.quarter})</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <div className="p-8 rounded-2xl bg-white border border-slate-200 hover:border-primary/30 hover:shadow-md transition-all group relative overflow-hidden">
               <div className="flex flex-col gap-6 relative z-10">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm transition-transform group-hover:scale-110', link.bg)}>
                    <link.icon className={cn('w-6 h-6', link.color)} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">{link.label}</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-2 tracking-wider group-hover:text-primary transition-colors">{link.desc}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                     <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Go to Page</span>
                     <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:bg-primary/5 group-hover:border-primary/20 transition-colors">
                        <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary" />
                     </div>
                  </div>
               </div>
            </div>
          </Link>
        ))}
      </div>

      {cycles?.length > 0 && (
        <div className="p-8 rounded-3xl border border-slate-200 bg-white shadow-sm">
           <div className="flex items-center justify-between mb-8">
              <div className="space-y-1">
                 <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" /> Performance Cycles
                 </h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Historical Timeline</p>
              </div>
           </div>
           
           <div className="space-y-3">
            {cycles.map((cycle: any, idx: number) => (
              <div 
                key={cycle.id} 
                className={cn(
                  'flex items-center justify-between p-5 rounded-2xl border transition-all duration-300 group',
                  cycle.status === 'ACTIVE' 
                    ? 'border-primary/20 bg-primary/5' 
                    : 'border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-200'
                )}
              >
                <div className="flex items-center gap-6">
                  <div className={cn('w-2.5 h-2.5 rounded-full relative',
                    cycle.status === 'ACTIVE' ? 'bg-emerald-500' :
                    cycle.status === 'CLOSED' ? 'bg-slate-300' : 'bg-amber-500'
                  )}>
                     {cycle.status === 'ACTIVE' && <div className="absolute inset-0 bg-emerald-500/30 blur-md rounded-full" />}
                  </div>
                  <div>
                    <div className="font-bold text-base text-slate-900 group-hover:text-primary transition-colors">{cycle.name}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5 tracking-wider flex items-center gap-2">
                       {cycle.type} <div className="w-1 h-1 rounded-full bg-slate-200" /> {cycle.year}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-8">
                   {cycle.status === 'ACTIVE' && (
                      <div className="hidden sm:flex flex-col items-end gap-1.5 min-w-[120px]">
                         <div className="flex items-center justify-between w-full text-[9px] font-bold text-primary uppercase">
                            <span>PROGRESS</span>
                            <span>82%</span>
                         </div>
                         <div className="h-1 w-full bg-primary/10 rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-[82%]" />
                         </div>
                      </div>
                   )}
                   <span className={cn('text-[9px] px-4 py-1.5 rounded-lg font-bold uppercase tracking-wider border',
                     cycle.status === 'ACTIVE' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                     cycle.status === 'CLOSED' ? 'bg-slate-100 border-slate-200 text-slate-500' :
                     'bg-amber-50 border-amber-100 text-amber-600'
                   )}>
                     {cycle.status}
                   </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
