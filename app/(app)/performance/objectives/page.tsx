import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { objectivesApi, okrCyclesApi, keyResultsApi, actionPlansApi } from '@/lib/api'
import {
  Target, Plus, ChevronDown, ChevronRight, TrendingUp, Users,
  Circle, CheckCircle2, AlarmClock, AlertTriangle, XCircle, RefreshCw,
  KeySquare, GitBranch, BarChart3, Activity, Shield, Cpu, Zap, Star
} from 'lucide-react'
import { cn, getStatusBadgeClass, formatDate } from '@/lib/utils'
import { useAppStore } from '@/lib/store'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

const STATUS_ICONS: Record<string, any> = {
  ON_TRACK: CheckCircle2,
  AT_RISK: AlertTriangle,
  BEHIND: AlarmClock,
  COMPLETED: CheckCircle2,
  NOT_STARTED: Circle,
}

const STATUS_COLORS: Record<string, string> = {
  ON_TRACK: 'text-emerald-600',
  AT_RISK: 'text-amber-600',
  BEHIND: 'text-rose-600',
  COMPLETED: 'text-primary',
  NOT_STARTED: 'text-slate-400',
}

function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('h-1.5 w-full bg-slate-100 rounded-full overflow-hidden', className)}>
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, value)}%` }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className={cn('h-full', 
          value >= 70 ? 'bg-emerald-500' : value >= 40 ? 'bg-primary' : value >= 20 ? 'bg-amber-500' : 'bg-rose-500'
        )} 
      />
    </div>
  )
}

function ObjectiveCard({ obj, onExpand, expanded }: { obj: any; onExpand: () => void; expanded: boolean }) {
  const StatusIcon = STATUS_ICONS[obj.status] || Circle
  const statusColor = STATUS_COLORS[obj.status] || 'text-slate-500'

  return (
    <div className="rounded-3xl border border-slate-200 bg-white hover:border-primary/20 transition-all overflow-hidden shadow-sm">
      <div
        className="p-6 cursor-pointer flex items-start gap-5"
        onClick={onExpand}
      >
        <div className={cn('mt-1 shrink-0 p-3 rounded-xl bg-slate-50 border border-slate-100', statusColor)}>
          <StatusIcon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
               <h3 className="font-bold text-base text-slate-900 group-hover:text-primary transition-colors">{obj.title}</h3>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{obj.type} <span className="mx-1">/</span> {obj.level}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className={cn('text-[9px] px-3 py-1 rounded-full font-bold uppercase tracking-wider border', 
                obj.status === 'ON_TRACK' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                obj.status === 'AT_RISK' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                obj.status === 'BEHIND' ? 'bg-rose-50 border-rose-100 text-rose-600' :
                'bg-slate-50 border-slate-200 text-slate-500'
              )}>
                {obj.status.replace('_', ' ')}
              </span>
            </div>
          </div>
 
          <div className="flex items-center gap-6">
            <div className="flex-1">
               <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Overall Progress</span>
                  <span className="text-xs font-bold text-slate-900">{Math.round(obj.progress)}%</span>
               </div>
               <ProgressBar value={obj.progress} />
            </div>
            
            {obj.owner && (
              <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl border border-slate-100 bg-slate-50">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 text-[10px] font-bold shadow-sm">
                  {obj.owner.firstName?.[0]}{obj.owner.lastName?.[0]}
                </div>
                <div className="hidden sm:block">
                   <p className="text-[10px] font-bold text-slate-900 uppercase leading-none">{obj.owner.firstName} {obj.owner.lastName}</p>
                   <p className="text-[8px] font-medium text-slate-500 uppercase mt-1">{obj.level}</p>
                </div>
              </div>
            )}
          </div>
 
          <div className="flex items-center gap-4 pt-1">
            <div className="flex items-center gap-1.5">
               <KeySquare className="w-3 h-3 text-slate-400" />
               <span className="text-[9px] font-bold text-slate-500 uppercase">{obj._count?.keyResults || 0} Key Results</span>
            </div>
            {obj._count?.children > 0 && (
              <div className="flex items-center gap-1.5">
                 <GitBranch className="w-3 h-3 text-slate-400" />
                 <span className="text-[9px] font-bold text-slate-500 uppercase">{obj._count.children} Sub-objectives</span>
              </div>
            )}
          </div>
        </div>
        <div className="pt-2">
           <div className={cn('p-1.5 rounded-full border border-slate-100 text-slate-400 transition-all', expanded && 'bg-primary/5 text-primary rotate-180 border-primary/20')}>
              <ChevronDown className="w-4 h-4" />
           </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-slate-50/50 border-t border-slate-100"
          >
            {obj.keyResults?.length > 0 ? (
               <div className="p-6 space-y-6">
                  {obj.keyResults.map((kr: any) => (
                    <div key={kr.id} className="space-y-3 group/kr">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-primary group-hover/kr:border-primary/30 transition-colors shadow-sm">
                             <KeySquare className="w-5 h-5" />
                          </div>
                          <div>
                             <h4 className="text-sm font-bold text-slate-900">{kr.title}</h4>
                             <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Key Result</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-900">
                             {kr.type === 'NUMBER' ? `${kr.currentValue}/${kr.targetValue}` : `${Math.round(kr.progress)}%`}
                          </p>
                          {kr.unit && <p className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">{kr.unit}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 pl-13">
                        <ProgressBar value={kr.progress} />
                        <span className="text-[10px] font-bold w-10 text-right text-slate-500">{Math.round(kr.progress)}%</span>
                      </div>
                      {kr._count?.blockers > 0 && (
                        <div className="pl-13">
                           <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-rose-50 text-[9px] font-bold text-rose-600 uppercase tracking-wider border border-rose-100">
                              <AlertTriangle className="w-3 h-3" /> {kr._count.blockers} Blockers
                           </div>
                        </div>
                      )}
                    </div>
                  ))}
               </div>
            ) : (
               <div className="p-10 text-center space-y-3">
                  <Activity className="w-8 h-8 mx-auto text-slate-200" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">No key results defined</p>
               </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CreateObjectiveModal({ open, onClose, cycleId, cycles }: any) {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    title: '', description: '', type: 'INDIVIDUAL', level: 'IC',
    cycleId: cycleId || '', status: 'NOT_STARTED'
  })

  const mutation = useMutation({
    mutationFn: (data: any) => objectivesApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['objectives'] })
      toast.success('Objective created successfully!')
      onClose()
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Failed to create objective')
  })

  if (!open) return null
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
         initial={{ scale: 0.95, opacity: 0 }}
         animate={{ scale: 1, opacity: 1 }}
         className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between p-8 border-b border-slate-100 text-slate-900">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-3">
            <Target className="w-6 h-6 text-primary" /> Create Objective
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><XCircle className="w-6 h-6" /></button>
        </div>
        
        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Objective Title *</label>
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Enter objective title..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white focus:border-primary/30 transition-all font-medium"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Describe the desired outcome..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white focus:border-primary/30 transition-all resize-none font-medium"
            />
          </div>
 
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Level</label>
              <select value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 cursor-pointer appearance-none">
                {['CEO', 'CXO', 'MANAGER', 'FLM', 'IC'].map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 cursor-pointer appearance-none">
                {['COMPANY', 'DEPARTMENT', 'TEAM', 'INDIVIDUAL'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
 
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">OKR Cycle</label>
            <select value={form.cycleId} onChange={e => setForm({ ...form, cycleId: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 cursor-pointer appearance-none">
              <option value="">Select Cycle...</option>
              {cycles?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
 
        <div className="p-8 border-t border-slate-100 flex gap-3 justify-end items-center">
          <button onClick={onClose} className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
          <button
            onClick={() => mutation.mutate(form)}
            disabled={mutation.isPending || !form.title || !form.cycleId}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50 transition-all shadow-sm"
          >
            {mutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
            Create Objective
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function ObjectivesPage() {
  const { activeCycleId, setActiveCycleId } = useAppStore()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [levelFilter, setLevelFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const { data: cycles } = useQuery({
    queryKey: ['okr-cycles'],
    queryFn: () => okrCyclesApi.list().then(r => r.data.data),
  })

  useEffect(() => {
    if (!activeCycleId && Array.isArray(cycles) && cycles.length > 0) {
      setActiveCycleId(cycles[0].id)
    }
  }, [cycles, activeCycleId, setActiveCycleId])

  const selectedCycle = activeCycleId || (Array.isArray(cycles) && cycles[0]?.id)

  const { data, isLoading } = useQuery({
    queryKey: ['objectives', selectedCycle, levelFilter, statusFilter, typeFilter],
    queryFn: () => objectivesApi.list({
      cycleId: selectedCycle,
      level: levelFilter || undefined,
      status: statusFilter || undefined,
      type: typeFilter || undefined,
      limit: 50
    }).then(r => r.data.data),
    enabled: !!selectedCycle,
  })

  const objectives = data || []
  const stats = {
    total: objectives.length,
    avgProgress: objectives.length > 0
      ? Math.round(objectives.reduce((s: number, o: any) => s + o.progress, 0) / objectives.length) : 0,
    onTrack: objectives.filter((o: any) => o.status === 'ON_TRACK').length,
    atRisk: objectives.filter((o: any) => o.status === 'AT_RISK' || o.status === 'BEHIND').length,
  }

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8 pb-10 border-b border-slate-100 relative">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-4">
            Strategic Objectives
            <Target className="w-8 h-8 text-primary" />
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Manage and track your organization's strategic objectives and key results.
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-3 px-6 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create Objective
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total OKRs', value: stats.total, color: 'text-primary', bg: 'bg-primary/5', icon: Target },
          { label: 'Avg Progress', value: `${stats.avgProgress}%`, color: 'text-violet-600', bg: 'bg-violet-50', icon: TrendingUp },
          { label: 'On Track', value: stats.onTrack, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
          { label: 'At Risk', value: stats.atRisk, color: 'text-rose-600', bg: 'bg-rose-50', icon: AlertTriangle },
        ].map((s) => (
          <div key={s.label} className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center gap-4">
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center border transition-colors', s.bg, s.label === 'Total OKRs' ? 'border-primary/10' : 'border-slate-50')}>
               <s.icon className={cn('w-6 h-6', s.color)} />
            </div>
            <div>
               <div className="text-xl font-bold text-slate-900">{s.value}</div>
               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 p-4 rounded-3xl bg-white border border-slate-200 shadow-sm">
        <select value={selectedCycle || ''} onChange={e => setActiveCycleId(e.target.value)}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-600 uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all appearance-none cursor-pointer min-w-[180px]">
          {cycles?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        
        {[
          { label: 'Level', key: levelFilter, set: setLevelFilter, options: ['CEO', 'CXO', 'MANAGER', 'FLM', 'IC'] },
          { label: 'Status', key: statusFilter, set: setStatusFilter, options: ['ON_TRACK', 'AT_RISK', 'BEHIND', 'COMPLETED', 'NOT_STARTED'] },
          { label: 'Type', key: typeFilter, set: setTypeFilter, options: ['COMPANY', 'DEPARTMENT', 'TEAM', 'INDIVIDUAL'] },
        ].map(f => (
          <select key={f.label} value={f.key} onChange={e => f.set(e.target.value)}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all appearance-none cursor-pointer">
            <option value="">{f.label}</option>
            {f.options.map(o => <option key={o} value={o}>{o.replace('_', ' ')}</option>)}
          </select>
        ))}
      </div>

      {/* Objectives List */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="space-y-4">
             {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 rounded-3xl bg-slate-50 animate-pulse border border-slate-100" />
             ))}
          </div>
        ) : objectives.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 bg-slate-50 border border-dashed border-slate-200 rounded-3xl">
            <Target className="w-12 h-12 text-slate-200" />
            <div className="text-center space-y-1">
               <p className="text-slate-900 font-bold text-lg">No objectives found</p>
               <p className="text-slate-500 text-sm font-medium">Get started by creating your first strategic objective.</p>
            </div>
          </div>
        ) : (
          objectives.map((obj: any) => (
            <ObjectiveCard
              key={obj.id}
              obj={obj}
              expanded={expandedId === obj.id}
              onExpand={() => setExpandedId(expandedId === obj.id ? null : obj.id)}
            />
          ))
        )}
      </div>

      <CreateObjectiveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        cycleId={selectedCycle}
        cycles={cycles}
      />
    </div>
  )
}

