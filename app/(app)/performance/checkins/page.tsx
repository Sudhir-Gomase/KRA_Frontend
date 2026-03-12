import { CheckCircle2, ServerCrash, Activity, Zap, Cpu, Globe, Waves } from 'lucide-react'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

export default function SynchronizationPulse() {
  return (
    <div className="space-y-10 pb-12">
      {/* Pulse Header */}
      <div className="flex items-center justify-between flex-wrap gap-6 pb-10 border-b border-white/5 relative">
        <div className="absolute -left-10 top-0 bottom-0 w-1.5 bg-gradient-to-b from-emerald-500 to-cyan-500 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)]" />
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-4">
            Synchronization Pulse
            <Waves className="w-8 h-8 text-emerald-400 animate-pulse" />
          </h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-3">
            <Activity className="w-3.5 h-3.5 text-emerald-500/60" /> Frequency <span className="text-white italic">Alignment Checkpoints</span>
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <GlassCard className="!rounded-[48px] p-24 border-white/5 bg-[#0a0a14]/40 flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          
          <div className="w-24 h-24 bg-white/5 rounded-3xl border border-white/10 flex items-center justify-center mb-10 text-slate-500 shadow-inner scale-100 group-hover:scale-110 transition-transform duration-700">
            <ServerCrash className="w-12 h-12 opacity-30 group-hover:text-emerald-400 group-hover:opacity-100 transition-all" />
          </div>
          
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">
             Initializing <span className="text-emerald-500">Pulse Interface</span>
          </h2>
          <p className="text-slate-500 max-w-md text-sm font-medium leading-relaxed tracking-tight group-hover:text-slate-400 transition-colors">
            Our synchronization mesh is currently mapping the <strong>Pulse Interface</strong>. 
            Real-time alignment frequencies for system-wide performance nodes will be initialized in the next patch update.
          </p>
          
          <div className="mt-12 flex items-center gap-8">
             <div className="flex items-center gap-3 group/icon">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest group-hover/icon:text-white transition-colors">Pulse Calibration</span>
             </div>
             <div className="flex items-center gap-3 group/icon">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest group-hover/icon:text-white transition-colors">Neural Frequency</span>
             </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  )
}
