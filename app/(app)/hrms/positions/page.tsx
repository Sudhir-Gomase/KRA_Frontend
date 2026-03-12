'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { positionsApi } from '@/lib/api'
import { Briefcase, Plus, Trash2, Edit, Shield, RefreshCw, X, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

export default function PositionsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editPos, setEditPos] = useState<any>(null)
  const [form, setForm] = useState({ title: '', level: 'Employee', departmentId: '' })

  const { data: positions, isLoading } = useQuery({
    queryKey: ['positions-list'],
    queryFn: () => positionsApi.list({ limit: 100 }).then(r => r.data.data)
  })

  const mutation = useMutation({
    mutationFn: (data: any) => editPos ? positionsApi.update(editPos.id, data) : positionsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['positions-list'] })
      setModalOpen(false)
      toast.success(editPos ? 'Structure modified' : 'Position initialized')
      setEditPos(null)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => positionsApi.delete(id),
    onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['positions-list'] })
        toast.success('Position removed')
    }
  })

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between pb-8 border-b border-white/5">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-indigo-400" /> Member Positions
          </h1>
          <p className="text-slate-500 text-sm font-medium">Manage job professional titles and hierarchy bands.</p>
        </div>
        <button 
          onClick={() => { setEditPos(null); setForm({ title: '', level: 'Employee', departmentId: '' }); setModalOpen(true) }}
          className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-black uppercase tracking-widest shadow-2xl shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Position
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="h-40 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
            ))
        ) : positions?.length > 0 ? (
          positions.map((p: any) => (
            <motion.div 
              key={p.id} 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group relative bg-[#14141e]/40 backdrop-blur-2xl border border-white/5 rounded-[32px] p-6 hover:border-white/10 transition-all duration-300 shadow-xl overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner">
                      <Briefcase className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="flex items-center gap-2">
                      <button 
                        onClick={() => { setEditPos(p); setForm({ ...p }); setModalOpen(true) }} 
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => { if(confirm('Remove position?')) deleteMutation.mutate(p.id) }} 
                        className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:text-white hover:bg-rose-50 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                  </div>
                </div>
                
                <h3 className="font-black text-white text-base tracking-tight truncate mb-4">{p.title}</h3>
                
                <div className="flex items-center gap-3">
                  <span className={cn(
                      "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border shadow-inner",
                      p.level === 'CEO' || p.level === 'CXO' 
                        ? "bg-amber-500/10 border-amber-500/20 text-amber-400" 
                        : "bg-white/5 border-white/10 text-slate-400"
                  )}>
                      {p.level}
                  </span>
                  <div className="h-1 w-1 rounded-full bg-slate-700" />
                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-1.5 leading-none">
                    <Shield className="w-3.5 h-3.5" /> 
                    BAND {p.level === 'CEO' ? '1' : p.level === 'CXO' ? '2' : '3'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="md:col-span-2 lg:col-span-3 py-24 text-center bg-white/5 border border-white/5 border-dashed rounded-[40px] flex flex-col items-center gap-6">
             <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center opacity-20 shadow-inner">
                <Briefcase className="w-10 h-10 text-slate-500" />
             </div>
             <div className="space-y-2">
               <h3 className="font-black text-white text-xl uppercase tracking-widest">No Positions Yet</h3>
               <p className="text-slate-500 text-sm font-medium max-w-sm mx-auto">
                 Define your company's role hierarchy and workforce ranking to begin organizing the directory.
               </p>
             </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#14141e]/90 backdrop-blur-3xl border border-white/10 rounded-[40px] w-full max-w-md shadow-[0_0_80px_rgba(0,0,0,0.5)] overflow-hidden"
            >
              <div className="flex items-center justify-between p-8 border-b border-white/5">
                  <h2 className="text-xl font-black text-white tracking-tight uppercase">
                    {editPos ? 'Modify Rank' : 'Initialize Rank'}
                  </h2>
                  <button onClick={() => setModalOpen(false)} className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all shadow-lg">
                    <X className="w-6 h-6" />
                  </button>
              </div>
              
              <div className="p-8 space-y-8">
                  <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">PROFESSIONAL TITLE</label>
                     <input 
                      type="text" value={form.title} 
                      onChange={e => setForm({...form, title: e.target.value})}
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-medium shadow-inner" 
                     />
                  </div>
                  
                  <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">HIERARCHY BAND</label>
                     <div className="relative">
                       <select 
                        value={form.level} 
                        onChange={e => setForm({...form, level: e.target.value})}
                        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium appearance-none shadow-inner"
                       >
                         {['CEO', 'CXO', 'MANAGER', 'Employee'].map(l => (
                           <option key={l} value={l} className="bg-[#1a1a2e]">{l}</option>
                         ))}
                       </select>
                       <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                         <Shield className="w-4 h-4" />
                       </div>
                     </div>
                  </div>
              </div>

              <div className="p-8 border-t border-white/5 flex items-center justify-end gap-4">
                  <button onClick={() => setModalOpen(false)} className="px-6 py-3 text-xs font-black text-slate-400 uppercase tracking-widest hover:text-white transition-colors">Cancel</button>
                  <button 
                    onClick={() => mutation.mutate(form)}
                    disabled={!form.title || mutation.isPending}
                    className="px-8 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-black uppercase tracking-widest shadow-2xl shadow-indigo-600/30 flex items-center gap-3 hover:bg-indigo-500 disabled:opacity-50 transition-all"
                  >
                    {mutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    Synchronize
                  </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
