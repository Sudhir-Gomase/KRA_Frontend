'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { departmentsApi } from '@/lib/api'
import { Building2, Plus, Trash2, Edit, Users, ChevronRight, RefreshCw, X, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

function DeptCard({ dept, onEdit, onDelete, depth = 0 }: any) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = dept.children?.length > 0
  
  const typeColors: any = {
    BUSINESS_UNIT: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    DEPARTMENT: 'bg-violet-50 text-violet-600 border-violet-100',
    TEAM: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  }

  return (
    <div className={cn('border-l border-slate-100 pl-6 my-1', depth === 0 ? 'border-primary/20' : 'ml-4')}>
      <div className="group flex items-center gap-4 py-3 hover:bg-slate-50 rounded-2xl px-3 -ml-3 transition-all">
        {hasChildren && (
          <button 
            onClick={() => setExpanded(!expanded)} 
            className="shrink-0 text-slate-400 hover:text-primary transition-colors"
          >
            <ChevronRight className={cn('w-4 h-4 transition-transform duration-300', expanded && 'rotate-90')} />
          </button>
        )}
        {!hasChildren && <div className="w-4" />}
        
        <div className={cn(
          'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors', 
          typeColors[dept.type] || typeColors.DEPARTMENT
        )}>
          <Building2 className="w-5 h-5" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-slate-900 truncate">{dept.name}</span>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 uppercase tracking-wider whitespace-nowrap">
              {dept.type?.replace('_', ' ')}
            </span>
          </div>
          <div className="text-[10px] text-slate-500 flex items-center gap-3 mt-0.5 font-medium uppercase tracking-tight">
            {dept.code && <span className="text-primary/70 font-bold">{dept.code}</span>}
            <span className="flex items-center gap-1.5"><Users className="w-3 h-3" /> {dept._count?.employees || 0} Members</span>
            {dept.head && <span className="text-slate-400">• Head: {dept.head.firstName}</span>}
          </div>
        </div>
        
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-2 transition-all">
          <button 
            onClick={() => onEdit(dept)} 
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-primary hover:bg-white hover:border-primary transition-all"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => onDelete(dept)} 
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-white hover:border-rose-600 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      
      <AnimatePresence>
        {expanded && hasChildren && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {dept.children.map((child: any) => (
              <DeptCard key={child.id} dept={child} onEdit={onEdit} onDelete={onDelete} depth={depth + 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function DeptModal({ open, onClose, dept, allDepts }: any) {
  const qc = useQueryClient()
  const [form, setForm] = useState(dept || { name: '', code: '', description: '', parentId: '', type: 'DEPARTMENT' })

  const mutation = useMutation({
    mutationFn: (data: any) => dept ? departmentsApi.update(dept.id, data) : departmentsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['departments-tree'] })
      qc.invalidateQueries({ queryKey: ['departments-list'] })
      toast.success(dept ? 'Structure updated' : 'Entity created')
      onClose()
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Action failed')
  })

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white border border-slate-200 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between p-8 border-b border-slate-100 text-slate-900">
          <h2 className="text-xl font-bold tracking-tight">{dept ? 'Edit Department' : 'New Department'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {[
              { label: 'Department Name', key: 'name', type: 'text', placeholder: 'Engineering, Sales, etc.' },
              { label: 'Identifier Code', key: 'code', type: 'text', placeholder: 'ENG, SL-01' },
            ].map(f => (
              <div key={f.key} className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{f.label}</label>
                <input
                  type={f.type} value={(form as any)[f.key] || ''}
                  placeholder={f.placeholder}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white focus:border-primary/30 transition-all font-medium"
                />
              </div>
            ))}
          </div>
 
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Division Type</label>
              <select
                value={form.type || 'DEPARTMENT'}
                onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium appearance-none"
              >
                <option value="BUSINESS_UNIT">Corporate Division</option>
                <option value="DEPARTMENT">Department</option>
                <option value="TEAM">Team Unit</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Parent Entity</label>
              <select
                value={form.parentId || ''}
                onChange={e => setForm({ ...form, parentId: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium appearance-none"
              >
                <option value="">Standalone</option>
                {allDepts?.filter((d: any) => d.id !== dept?.id).map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
 
        <div className="p-8 border-t border-slate-100 flex gap-3 justify-end">
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-all">Cancel</button>
          <button
            onClick={() => mutation.mutate(form)}
            disabled={mutation.isPending || !form.name}
            className="px-8 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {mutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {dept ? 'Save Changes' : 'Create Department'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function DepartmentsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editDept, setEditDept] = useState<any>(null)

  const { data: tree, isLoading } = useQuery({
    queryKey: ['departments-tree'],
    queryFn: () => departmentsApi.tree().then(r => r.data.data),
  })

  const { data: allDepts } = useQuery({
    queryKey: ['departments-list'],
    queryFn: () => departmentsApi.list({ limit: 100 }).then(r => r.data.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => departmentsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['departments-tree'] }); toast.success('Component purged') },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Purge failed')
  })

  const flatDepts = (nodes: any[], result: any[] = []): any[] => {
    nodes?.forEach(n => { result.push(n); if (n.children) flatDepts(n.children, result) })
    return result
  }

  return (
    <div className="space-y-10 pb-12">
      {/* Matrix Header */}
      <div className="flex items-center justify-between pb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Organizational Structure
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Managing company hierarchy and department relations
          </p>
        </div>
        <button
          onClick={() => { setEditDept(null); setModalOpen(true) }}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Department</span>
        </button>
      </div>
      <div className="p-8 rounded-3xl border border-slate-200 bg-white shadow-sm min-h-[400px]">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-16 rounded-2xl bg-slate-50 animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : !tree?.length ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-20 h-20 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-center">
              <Building2 className="w-10 h-10 text-slate-300" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-slate-900 font-bold text-lg">No departments found</p>
              <p className="text-slate-500 text-sm font-medium">Get started by creating your first department.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {tree.map((dept: any) => (
              <DeptCard
                key={dept.id}
                dept={dept}
                onEdit={(d: any) => { setEditDept(d); setModalOpen(true) }}
                onDelete={(d: any) => {
                  if (confirm(`Remove department "${d.name}"?`)) deleteMutation.mutate(d.id)
                }}
              />
            ))}
          </div>
        )}
      </div>

      <DeptModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditDept(null) }}
        dept={editDept}
        allDepts={flatDepts(tree || [])}
      />
    </div>
  )
}

