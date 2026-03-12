import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { blockersApi } from '@/lib/api'
import { 
  AlertCircle, Plus, CheckCircle2, Clock, XCircle, RefreshCw, 
  AlertTriangle, Flame, Radio, ShieldAlert, Zap, Activity, Info
} from 'lucide-react'
import { cn, getStatusBadgeClass, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

const SEVERITY_CONFIG: Record<string, any> = {
  LOW: { color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', icon: Info, label: 'MINIMAL_DRIFT' },
  MEDIUM: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: AlertTriangle, label: 'NOMINAL_IMPEDANCE' },
  HIGH: { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', icon: ShieldAlert, label: 'HIGH_RESISTANCE' },
  CRITICAL: { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20', icon: Flame, label: 'THERMAL_OVERLOAD' },
}

function BlockerCard({ blocker, onResolve }: any) {
  const cfg = SEVERITY_CONFIG[blocker.severity] || SEVERITY_CONFIG.MEDIUM
  const Icon = cfg.icon
  const isResolved = blocker.status === 'RESOLVED' || blocker.status === 'CLOSED'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="h-full"
    >
      <GlassCard className={cn(
        'h-full p-8 border-white/5 transition-all duration-500 group relative overflow-hidden !rounded-[32px]',
        isResolved ? 'opacity-40 grayscale-[0.8]' : 'hover:bg-white/[0.03] hover:border-white/10'
      )}>
        {!isResolved && (
           <div className={cn('absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-5 blur-3xl rounded-full -mr-16 -mt-16 transition-opacity', 
             blocker.severity === 'CRITICAL' ? 'from-rose-500' : 'from-indigo-500'
           )} />
        )}

        <div className="flex items-start gap-6 relative z-10">
          <div className={cn('p-4 rounded-2xl shrink-0 border shadow-inner group-hover:scale-110 transition-transform duration-500', cfg.bg, cfg.border)}>
            <Icon className={cn('w-6 h-6', cfg.color)} />
          </div>
          
          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex items-start justify-between gap-4">
               <div>
                  <h3 className={cn('font-black text-lg text-white tracking-tight uppercase', isResolved && 'line-through opacity-50')}>{blocker.title}</h3>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Vector ID: {blocker.id.substring(0,8).toUpperCase()}</p>
               </div>
               <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={cn('text-[9px] px-4 py-1.5 rounded-xl font-black uppercase tracking-widest border', cfg.bg, cfg.color, cfg.border)}>
                    {cfg.label}
                  </span>
                  <span className={cn('text-[8px] px-3 py-1 rounded-lg font-black uppercase tracking-widest border border-white/5 bg-white/5 text-slate-400')}>
                    {blocker.status.replace('_', ' ')}
                  </span>
               </div>
            </div>

            {blocker.description && (
              <p className="text-sm text-slate-400 font-medium leading-relaxed tracking-tight group-hover:text-slate-300 transition-colors">{blocker.description}</p>
            )}

            <div className="flex items-center gap-6 pt-2 border-t border-white/5">
              <div className="flex items-center gap-2 group/meta">
                 <Radio className="w-3.5 h-3.5 text-slate-600 group-hover/meta:text-indigo-400 transition-colors" />
                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest group-hover/meta:text-white transition-colors">Source: {blocker.keyResult?.title || 'System Core'}</span>
              </div>
              <div className="flex items-center gap-2">
                 <Clock className="w-3.5 h-3.5 text-slate-700" />
                 <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{formatDate(blocker.createdAt)}</span>
              </div>
            </div>

            <AnimatePresence>
               {blocker.resolution && (
                 <motion.div 
                   initial={{ height: 0, opacity: 0 }}
                   animate={{ height: 'auto', opacity: 1 }}
                   className="mt-4 p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 group/res"
                 >
                   <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                      <Zap className="w-3 h-3 group-hover/res:animate-pulse" /> Post-Interference Protocol
                   </p>
                   <p className="text-xs text-emerald-300 font-medium leading-relaxed italic">{blocker.resolution}</p>
                 </motion.div>
               )}
            </AnimatePresence>

            {!isResolved && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  const resolution = prompt('Enter restoration protocol details (Resolution Description):')
                  if (resolution) onResolve(blocker.id, resolution)
                }}
                className="mt-4 inline-flex items-center gap-3 text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] px-4 py-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/10 hover:border-emerald-500/20 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" /> Initialize Restoration
              </motion.button>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  )
}

export default function SignalInterferenceProtocol() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('OPEN')
  const [severityFilter, setSeverityFilter] = useState('')

  const { data: blockers, isLoading } = useQuery({
    queryKey: ['blockers', statusFilter, severityFilter],
    queryFn: () => blockersApi.list({
      status: statusFilter || undefined,
      severity: severityFilter || undefined
    }).then(r => r.data.data),
  })

  const resolveMutation = useMutation({
    mutationFn: ({ id, resolution }: { id: string; resolution: string }) =>
      blockersApi.resolve(id, resolution),
    onSuccess: () => { 
      qc.invalidateQueries({ queryKey: ['blockers'] })
      toast.success('Vector restored! Protocols synchronized. ✅') 
    },
    onError: () => toast.error('Synchronization failed. Check neural link.')
  })

  const openCount = (blockers || []).filter((b: any) => b.status === 'OPEN').length
  const criticalCount = (blockers || []).filter((b: any) => b.severity === 'CRITICAL' && b.status === 'OPEN').length

  return (
    <div className="space-y-10 pb-12">
      {/* Protocol Header */}
      <div className="flex items-center justify-between flex-wrap gap-8 pb-10 border-b border-white/5 relative">
        <div className="absolute -left-10 top-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-500 to-rose-600 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.4)]" />
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-4 uppercase">
            Signal Interference
            <Radio className="w-8 h-8 text-amber-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-3">
             <Activity className="w-3.5 h-3.5 text-rose-500/60" /> Active <span className="text-white italic">Protocol Impedance Monitor</span>
          </p>
        </div>
        
        <div className="flex items-center gap-6">
           <div className="text-right">
              <div className="text-2xl font-black text-white">{openCount}</div>
              <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Active Drifts</div>
           </div>
           {criticalCount > 0 && (
              <div className="text-right px-6 py-2 border-l border-white/5">
                 <div className="text-2xl font-black text-rose-500 animate-pulse">{criticalCount}</div>
                 <div className="text-[9px] font-black text-rose-400 uppercase tracking-widest">Critical Faults</div>
              </div>
           )}
        </div>
      </div>

      {/* Critical Override Alert */}
      <AnimatePresence>
        {criticalCount > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <GlassCard className="bg-rose-500/10 border-rose-500/20 p-8 flex items-center gap-6 !rounded-[32px] overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-rose-500/5 via-transparent to-transparent animate-shimmer" />
              <div className="w-14 h-14 rounded-2xl bg-rose-500/20 flex items-center justify-center border border-rose-500/30 group-hover:scale-110 transition-transform">
                <Flame className="w-8 h-8 text-rose-500" />
              </div>
              <div className="flex-1">
                <p className="font-black text-white uppercase tracking-tighter text-lg leading-none">Thermal Overload Detected</p>
                <p className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] mt-2">Vector synchronization stalled: {criticalCount} nodes requiring immediate manual override protocol.</p>
              </div>
              <div className="hidden sm:block">
                 <Activity className="w-12 h-12 text-rose-500/20" />
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Matrix */}
      <div className="flex items-center justify-between flex-wrap gap-6 bg-white/[0.02] p-4 rounded-[40px] border border-white/5 backdrop-blur-3xl">
        <div className="flex gap-2 p-1.5 rounded-2xl bg-[#0a0a14] border border-white/10">
          {['', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map(s => (
            <button 
              key={s} 
              onClick={() => setStatusFilter(s)}
              className={cn(
                'px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                statusFilter === s
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-500 hover:text-white'
              )}
            >
              {s || 'Matrix View'}
            </button>
          ))}
        </div>
        
        <div className="relative group/select">
           <select 
             value={severityFilter} 
             onChange={e => setSeverityFilter(e.target.value)}
             className="px-8 py-3.5 rounded-2xl bg-white/5 border border-white/5 text-[10px] font-black text-slate-400 uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all appearance-none cursor-pointer min-w-[220px]"
           >
             <option value="" className="bg-[#0a0a14]">Resolution Depth: ALL</option>
             {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(s => (
               <option key={s} value={s} className="bg-[#0a0a14]">{s}</option>
             ))}
           </select>
           <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600">
              <RefreshCw className="w-3.5 h-3.5" />
           </div>
        </div>
      </div>

      {/* Persistence Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[...Array(4)].map((_, i) => (
             <div key={i} className="h-64 rounded-[40px] bg-white/5 border border-white/5 animate-pulse" />
          ))}
        </div>
      ) : !blockers?.length ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/[0.02] border border-dashed border-white/10 rounded-[60px] p-32 text-center"
        >
          <div className="w-24 h-24 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-10 group hover:scale-110 transition-transform duration-700">
             <CheckCircle2 className="w-12 h-12 text-emerald-500 opacity-40 group-hover:opacity-100 transition-opacity" />
          </div>
          <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Zero Interference Vectors</h3>
          <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em] mt-4">System operating at peak synchronization efficiency. All clear for {statusFilter || 'current'} iteration.</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {(blockers || []).map((b: any) => (
            <BlockerCard
              key={b.id} blocker={b}
              onResolve={(id: string, resolution: string) => resolveMutation.mutate({ id, resolution })}
            />
          ))}
        </div>
      )}
    </div>
  )
}

