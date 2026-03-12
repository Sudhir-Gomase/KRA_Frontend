import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi } from '@/lib/api'
import { 
  ListTodo, Plus, CheckCircle2, Circle, Clock, AlertTriangle, 
  XCircle, RefreshCw, Server, Database, Cpu, Activity, Zap, ShieldCheck
} from 'lucide-react'
import { cn, getStatusBadgeClass, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
// import { GlassCard } from '@/components/ui/glass-card' // GlassCard is no longer used in the list view

const TASK_STATUS_MAP: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'Review',
  DONE: 'Completed',
  BLOCKED: 'Blocked',
}

const STATUS_COLORS: Record<string, string> = {
  TODO: 'bg-slate-100 border-slate-200 text-slate-500',
  IN_PROGRESS: 'bg-primary/5 border-primary/20 text-primary',
  REVIEW: 'bg-amber-50 border-amber-200 text-amber-600',
  DONE: 'bg-emerald-50 border-emerald-200 text-emerald-600',
  BLOCKED: 'bg-rose-50 border-rose-200 text-rose-600',
}

function KanbanColumn({ status, tasks, onStatusChange, onApprove }: any) {
  const count = tasks.length
  return (
    <div className="flex-1 min-w-[300px] h-[700px] flex flex-col">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <div className={cn('w-2 h-2 rounded-full', 
            status === 'DONE' ? 'bg-emerald-500' : 
            status === 'BLOCKED' ? 'bg-rose-500' : 
            status === 'IN_PROGRESS' ? 'bg-primary' : 'bg-slate-400'
          )} />
          <span className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">{TASK_STATUS_MAP[status]}</span>
        </div>
        <span className="bg-slate-100 text-slate-400 text-[9px] px-2 py-0.5 rounded-full font-bold border border-slate-200">{count}</span>
      </div>
      
      <div className="flex-1 p-3 rounded-3xl bg-slate-50 border border-slate-200/60 overflow-y-auto space-y-3 scrollbar-hide">
        {tasks.map((task: any) => (
          <div key={task.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-primary/20 transition-all group cursor-pointer space-y-3">
            <div className="flex items-start gap-3">
              <div className={cn('w-1 h-4 rounded-full mt-0.5 shrink-0',
                task.priority === 'CRITICAL' ? 'bg-rose-500' :
                task.priority === 'HIGH' ? 'bg-amber-500' :
                task.priority === 'MEDIUM' ? 'bg-primary' : 'bg-slate-300'
              )} />
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-bold text-slate-900 leading-tight">{task.title}</p>
                {task.actionPlan?.keyResult?.objective?.title && (
                  <p className="text-[9px] text-slate-400 font-bold uppercase truncate">
                    {task.actionPlan.keyResult.objective.title}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
               {task.dueDate && (
                 <p className="text-[9px] font-bold text-slate-400 flex items-center gap-1.5 uppercase">
                   <Clock className="w-3 h-3" /> {formatDate(task.dueDate)}
                 </p>
               )}
               <span className={cn('text-[8px] px-2 py-0.5 rounded-md font-bold uppercase border uppercase', 
                 task.priority === 'CRITICAL' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                 task.priority === 'HIGH' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                 'bg-slate-50 text-slate-500 border-slate-200'
               )}>
                  {task.priority}
               </span>
            </div>

            {task.requiresApproval && task.approvalStatus === 'PENDING' && (
              <div className="mt-2 p-3 bg-amber-50 border border-amber-100 rounded-xl space-y-2">
                <span className="text-[9px] font-bold text-amber-600 flex items-center gap-1.5 uppercase">
                  <Zap className="w-3 h-3" /> Awaiting Approval
                </span>
                <div className="flex gap-2">
                  <button onClick={(e) => { e.stopPropagation(); onApprove(task.id, 'APPROVED') }} className="flex-1 py-1.5 bg-white border border-amber-200 text-emerald-600 rounded-lg text-[9px] font-bold uppercase hover:bg-emerald-50 transition-colors">Approve</button>
                  <button onClick={(e) => { e.stopPropagation(); onApprove(task.id, 'REJECTED') }} className="flex-1 py-1.5 bg-white border border-amber-200 text-rose-600 rounded-lg text-[9px] font-bold uppercase hover:bg-rose-50 transition-colors">Reject</button>
                </div>
              </div>
            )}

            <div className="hidden group-hover:flex items-center gap-2 pt-3 border-t border-slate-50">
               {Object.keys(TASK_STATUS_MAP).filter(s => s !== status && s !== 'DONE').map(s => (
                 <button
                   key={s}
                   onClick={() => onStatusChange(task.id, s)}
                   className="text-[8px] font-bold uppercase px-2 py-1 rounded bg-slate-50 border border-slate-100 text-slate-400 hover:text-primary hover:border-primary/20 transition-all"
                 >
                   {TASK_STATUS_MAP[s]}
                 </button>
               ))}
               {status !== 'DONE' && task.approvalStatus !== 'PENDING' && (
                 <button
                   onClick={() => onStatusChange(task.id, 'DONE')}
                   className="text-[8px] font-bold uppercase px-2 py-1 rounded bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 transition-all ml-auto"
                 >
                   Complete
                 </button>
               )}
            </div>
          </div>
        ))}
        {count === 0 && (
          <div className="h-full flex flex-col items-center justify-center py-16 gap-3">
             <ListTodo className="w-8 h-8 text-slate-200" />
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">No tasks</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function TasksPage() {
  const qc = useQueryClient()
  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const [priorityFilter, setPriorityFilter] = useState('')
 
  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', priorityFilter],
    queryFn: () => tasksApi.list({ priority: priorityFilter || undefined, limit: 100 }).then(r => r.data.data),
  })
 
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => tasksApi.updateStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); toast.success('Task updated') },
    onError: () => toast.error('Update failed')
  })
 
  const approveMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => tasksApi.approve(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); toast.success('Approval processed') },
    onError: () => toast.error('Approval failed')
  })
 
  const tasksByStatus = Object.keys(TASK_STATUS_MAP).reduce((acc, s) => {
    acc[s] = (tasks || []).filter((t: any) => t.status === s)
    return acc
  }, {} as Record<string, any[]>)
 
  return (
    <div className="space-y-10 pb-12">
      <div className="flex items-center justify-between flex-wrap gap-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            Task Management
            <ListTodo className="w-7 h-7 text-primary" />
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
             Track and manage operational tasks linked to OKRs
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-slate-100 p-1 rounded-xl flex border border-slate-200">
            {(['kanban', 'list'] as const).map(v => (
              <button 
                key={v} 
                onClick={() => setView(v)}
                className={cn('px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all',
                  view === v ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'
                )}
              >
                {v === 'kanban' ? 'Board' : 'List'}
              </button>
            ))}
          </div>
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-[10px] font-bold text-slate-600 uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all appearance-none cursor-pointer min-w-[150px]"
          >
            <option value="">All Priorities</option>
            {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {[...Array(5)].map((_, i) => <div key={i} className="h-[600px] bg-white/5 border border-white/5 rounded-[40px] animate-pulse" />)}
          </div>
        ) : view === 'kanban' ? (
          <motion.div 
            key="kanban"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex gap-8 overflow-x-auto pb-8 scrollbar-hide"
          >
            {Object.keys(TASK_STATUS_MAP).map(s => (
              <KanbanColumn
                key={s} status={s} tasks={tasksByStatus[s] || []}
                onStatusChange={(id: string, status: string) => statusMutation.mutate({ id, status })}
                onApprove={(id: string, status: string) => approveMutation.mutate({ id, status })}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div 
            key="list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
               <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                   <thead>
                     <tr className="bg-slate-50 border-b border-slate-200">
                       <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Task</th>
                       <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Objective</th>
                       <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Priority</th>
                       <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Due Date</th>
                       <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                     </tr>
                   </thead>
                   <tbody>
                     {(tasks || []).map((task: any) => (
                       <tr key={task.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                         <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center text-primary shadow-sm">
                                  <Activity className="w-4 h-4" />
                               </div>
                               <span className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{task.title}</span>
                            </div>
                         </td>
                         <td className="px-8 py-5">
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                             {task.actionPlan?.keyResult?.objective?.title || '-'}
                           </span>
                         </td>
                         <td className="px-8 py-5">
                           <span className={cn('text-[9px] px-3 py-1 rounded-full font-bold uppercase border',
                             task.priority === 'CRITICAL' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                             task.priority === 'HIGH' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                             'bg-slate-50 text-slate-500 border-slate-200'
                           )}>
                             {task.priority}
                           </span>
                         </td>
                         <td className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{formatDate(task.dueDate)}</td>
                         <td className="px-8 py-5">
                            <span className={cn('text-[10px] font-bold uppercase px-3 py-1 rounded-full border', STATUS_COLORS[task.status])}>
                              {TASK_STATUS_MAP[task.status]}
                            </span>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

