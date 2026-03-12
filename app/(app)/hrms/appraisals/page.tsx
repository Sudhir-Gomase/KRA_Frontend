import { Award, Zap, Activity, Shield, Target, Cpu, RefreshCw, BarChart3, Star, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

const iterations = [
  { id: '1', title: 'Q1 Core Alignment', cycle: 'H1-2026', status: 'SYNCHRONIZING', progress: 68, members: 124, type: 'VECTOR_PULSE' },
  { id: '2', title: 'Neural Feedback v4', cycle: 'Q1-2026', status: 'ACTIVE', progress: 42, members: 86, type: 'RECURSIVE_360' },
  { id: '3', title: 'Leadership Vector 01', cycle: 'ANNUAL-2025', status: 'COMPLETED', progress: 100, members: 12, type: 'CORE_VALIDATION' },
]

export default function AppraisalsPage() {
  return (
    <div className="space-y-10 pb-12">
      {/* Precision Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
        <div className="relative group">
          <div className="absolute -left-10 top-0 bottom-0 w-1.5 bg-gradient-to-b from-indigo-500 via-purple-600 to-transparent rounded-full shadow-[0_0_20px_rgba(99,102,241,0.5)]" />
          <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-4">
            Performance Iterations
            <div className="relative">
               <Shield className="w-8 h-8 text-indigo-400 fill-indigo-400/10" />
               <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full" />
            </div>
          </h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mt-3 flex items-center gap-3">
            <Activity className="w-3.5 h-3.5 text-emerald-500/60" />
            Recursive Synchronization Protocol <span className="text-indigo-400 italic">v4.2.0</span>
          </p>
        </div>

        <div className="flex items-center gap-4">
           <motion.button 
             whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
             className="px-8 py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black text-white uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3 shadow-xl"
           >
             <Clock className="w-4 h-4 text-slate-400" /> Historical Logs
           </motion.button>
           <motion.button 
             whileHover={{ scale: 1.05, y: -4, boxShadow: '0 20px 40px rgba(99, 102, 241, 0.4)' }} whileTap={{ scale: 0.98 }}
             className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white text-[11px] font-black uppercase tracking-widest border border-white/20 flex items-center gap-3"
           >
             <Zap className="w-4 h-4 text-indigo-200" /> Initialize Iteration
           </motion.button>
        </div>
      </div>

      {/* Analytics Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'SYNCH_HEALTH', val: '98.4%', icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'PENDING_NODES', val: '42', icon: Cpu, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'AVERAGE_VECTOR', val: '4.8', icon: Star, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'GLOBAL_DRIFT', val: '-0.2%', icon: Target, color: 'text-rose-400', bg: 'bg-rose-400/10' },
        ].map((stat, i) => (
          <GlassCard key={i} className="p-6 group hover:border-white/20 transition-all cursor-default overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} blur-[60px] -mr-10 -mt-10 rounded-full opacity-40 group-hover:opacity-100 transition-opacity`} />
            <div className="flex items-center gap-4 relative z-10">
               <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center border border-white/5`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
               </div>
               <div>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">{stat.label}</p>
                  <p className="text-2xl font-black text-white tracking-tight tabular-nums mt-0.5">{stat.val}</p>
               </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Active Iterations Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
               <BarChart3 className="w-4 h-4 text-indigo-500" /> Active Sync Streams
             </h3>
             <div className="text-[9px] font-bold text-indigo-400 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                LATEST_DEFAULTS_ACTIVE
             </div>
          </div>

          <div className="space-y-4">
            {iterations.map((iter, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={iter.id}
              >
                <GlassCard className="p-6 group cursor-pointer hover:bg-white/[0.03] transition-all border-white/5 hover:border-white/10">
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-1 space-y-4 w-full">
                       <div className="flex items-center justify-between">
                          <div className="space-y-1">
                             <div className="flex items-center gap-3">
                                <h4 className="text-lg font-bold text-white tracking-tight">{iter.title}</h4>
                                <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-500 uppercase tracking-widest">{iter.type}</span>
                             </div>
                             <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">{iter.cycle}</p>
                          </div>
                          <div className="text-right">
                             <div className={`text-[9px] font-black tracking-[0.2em] uppercase ${iter.status === 'SYNCHRONIZING' ? 'text-indigo-400 animate-pulse' : iter.status === 'ACTIVE' ? 'text-emerald-400' : 'text-slate-500'}`}>
                                {iter.status}
                             </div>
                             <div className="text-[10px] font-bold text-slate-400 mt-1">{iter.members} ENTITIES</div>
                          </div>
                       </div>
                       
                       <div className="space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-black uppercase text-slate-500 tracking-widest">
                             <span>Alignment Progress</span>
                             <span className="text-indigo-400">{iter.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                             <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${iter.progress}%` }}
                               transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 + idx * 0.1 }}
                               className={`h-full bg-gradient-to-r ${iter.status === 'COMPLETED' ? 'from-emerald-500 to-teal-500' : 'from-indigo-500 via-purple-500 to-indigo-600'} rounded-full`}
                             />
                          </div>
                       </div>
                    </div>
                    
                    <div className="flex md:flex-col gap-2 w-full md:w-auto">
                       <button className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-white hover:bg-white/10 transition-all">Inspect</button>
                       <button className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:bg-indigo-500/20 transition-all">Synchronize</button>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
           <GlassCard className="p-8 border-indigo-500/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden group">
              <div className="absolute inset-0 bg-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 space-y-8">
                 <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Neural Engine</h3>
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                       <Shield className="w-4 h-4 text-emerald-400" />
                    </div>
                 </div>
                 
                 <div className="text-center py-6 space-y-4">
                    <div className="w-20 h-20 bg-[#0a0a14] rounded-[32px] border border-white/10 flex items-center justify-center mx-auto shadow-inner group-hover:rotate-12 transition-transform duration-500">
                       <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin-slow" />
                    </div>
                    <div className="space-y-2">
                       <p className="text-sm font-black text-white uppercase tracking-tight">System Initialization</p>
                       <p className="text-[10px] text-slate-500 font-bold leading-relaxed max-w-[200px] mx-auto">
                          Global vector alignment protocols are currently executing recursive cycles for H1.
                       </p>
                    </div>
                 </div>
                 
                 <motion.button 
                   whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                   className="w-full py-3.5 rounded-2xl bg-white/5 border border-white/5 text-[10px] font-black text-slate-300 uppercase tracking-widest hover:bg-white/10 transition-all shadow-inner"
                 >
                    Recalibrate Vector
                 </motion.button>
              </div>
           </GlassCard>

           <div className="px-4 space-y-6">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Protocol Parameters</h3>
              <div className="space-y-5">
                 {[
                   { label: 'Recursive Pulse', status: 'ACTIVE', color: 'bg-emerald-400' },
                   { label: 'Neural Mapping', status: 'SYNCHING', color: 'bg-indigo-400' },
                   { label: 'Vector Logic', status: 'READY', color: 'bg-slate-400' },
                 ].map((p, i) => (
                   <div key={i} className="flex items-center justify-between group cursor-default">
                      <span className="text-[11px] font-bold text-slate-400 group-hover:text-white transition-colors">{p.label}</span>
                      <div className="flex items-center gap-3">
                         <span className="text-[9px] font-black text-slate-500 tracking-widest">{p.status}</span>
                         <div className={`w-1.5 h-1.5 rounded-full ${p.color} shadow-[0_0_8px] shadow-current`} />
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  )
}

