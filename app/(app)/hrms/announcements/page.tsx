'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { announcementsApi, departmentsApi } from '@/lib/api'
import { Megaphone, Plus, Calendar, Bell, Shield, Users, Building, Info, AlertTriangle, Trash2, CheckCircle2, X, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

export default function AnnouncementsPage() {
  const qc = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    message: '',
    targetAudience: 'COMPANY',
    departmentId: '',
    priorityLevel: 'NORMAL'
  })

  const { data: announcements, isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => announcementsApi.list().then(r => r.data.data)
  })

  const { data: depts } = useQuery({
    queryKey: ['departments-list'],
    queryFn: () => departmentsApi.list().then(r => r.data.data)
  })

  const createMutation = useMutation({
    mutationFn: (data: any) => announcementsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['announcements'] })
      setIsModalOpen(false)
      toast.success('Broadcast initialized')
      setForm({ title: '', message: '', targetAudience: 'COMPANY', departmentId: '', priorityLevel: 'NORMAL' })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => announcementsApi.delete(id),
    onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['announcements'] })
        toast.success('Broadcast data purged')
    }
  })

  const getPriorityIcon = (level: string) => {
    switch(level) {
        case 'URGENT': return <AlertTriangle className="w-5 h-5 text-rose-400" />
        case 'HIGH': return <Bell className="w-5 h-5 text-amber-400" />
        default: return <Info className="w-5 h-5 text-indigo-400" />
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between pb-8 border-b border-white/5">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Megaphone className="w-8 h-8 text-indigo-400" /> Corporate Broadcasts
          </h1>
          <p className="text-slate-500 text-sm font-medium">Distribute organization-wide communications and updates.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-black uppercase tracking-widest shadow-2xl shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
        >
          <Plus className="w-4 h-4" /> Initialize Broadcast
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="h-48 rounded-[32px] bg-white/5 animate-pulse border border-white/5" />
            ))
        ) : announcements?.length > 0 ? (
          announcements.map((a: any) => (
            <motion.div 
              key={a.id} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative bg-[#14141e]/40 backdrop-blur-2xl border border-white/5 rounded-[32px] p-8 hover:border-white/10 transition-all duration-300 shadow-xl overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative z-10 flex items-start justify-between">
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner shrink-0 mt-1">
                    {getPriorityIcon(a.priorityLevel)}
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-black text-xl text-white tracking-tight">{a.title}</h3>
                        <span className={cn(
                            "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border shadow-inner",
                            a.priorityLevel === 'URGENT' ? "bg-rose-500/10 border-rose-500/20 text-rose-400" :
                            a.priorityLevel === 'HIGH' ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                            "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                        )}>
                          {a.priorityLevel === 'URGENT' ? 'CRITICAL' : a.priorityLevel === 'HIGH' ? 'PRIORITY' : 'STANDARD'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <span className="flex items-center gap-1.5 leading-none"><Calendar className="w-3.5 h-3.5" /> {new Date(a.publishDate).toLocaleDateString()}</span>
                        <div className="h-1 w-1 rounded-full bg-slate-700" />
                        <span className="flex items-center gap-1.5 leading-none"><Shield className="w-3.5 h-3.5" /> BY {a.author?.firstName} {a.author?.lastName}</span>
                        <div className="h-1 w-1 rounded-full bg-slate-700" />
                        <span className="flex items-center gap-1.5 leading-none">
                          {a.targetAudience === 'COMPANY' ? <Users className="w-3.5 h-3.5" /> : <Building className="w-3.5 h-3.5" />}
                          {a.targetAudience} {a.department?.name ? `(${a.department.name})` : ''}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-sm leading-relaxed text-slate-400 whitespace-pre-wrap max-w-4xl font-medium">
                      {a.message}
                    </div>
                  </div>
                </div>
                <button 
                    onClick={() => { if(confirm('Remove this broadcast?')) deleteMutation.mutate(a.id) }}
                    className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="py-24 text-center bg-white/5 border border-white/5 border-dashed rounded-[40px] flex flex-col items-center gap-6">
             <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center opacity-20 shadow-inner">
                <Megaphone className="w-10 h-10 text-slate-500" />
             </div>
             <div className="space-y-2">
               <h3 className="font-black text-white text-xl uppercase tracking-widest">No Active Broadcasts</h3>
               <p className="text-slate-500 text-sm font-medium max-w-sm mx-auto">
                 Initialize your first organization-wide communication to keep the team synched.
               </p>
             </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#14141e]/90 backdrop-blur-3xl border border-white/10 rounded-[40px] w-full max-w-2xl shadow-[0_0_80px_rgba(0,0,0,0.5)] overflow-hidden"
            >
              <div className="flex items-center justify-between p-8 border-b border-white/5">
                <h2 className="text-xl font-black text-white tracking-tight uppercase">Initialize Broadcast</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all shadow-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-8 space-y-6">
                 <div className="space-y-2.5">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">BROADCAST TITLE</label>
                   <input 
                     type="text" value={form.title} 
                     onChange={e => setForm({...form, title: e.target.value})}
                     placeholder="Enter concise headline"
                     className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-medium shadow-inner" 
                   />
                 </div>
                 <div className="space-y-2.5">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">CONTENT PAYLOAD</label>
                   <textarea 
                     rows={4} value={form.message} 
                     onChange={e => setForm({...form, message: e.target.value})}
                     placeholder="Detailed message content..."
                     className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-medium shadow-inner resize-none" 
                   />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">DISTRIBUTION MATRIX</label>
                      <select 
                        value={form.targetAudience} 
                        onChange={e => setForm({...form, targetAudience: e.target.value})}
                        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium appearance-none shadow-inner"
                      >
                         <option value="COMPANY" className="bg-[#1a1a2e]">ORGANIZATION-WIDE</option>
                         <option value="DEPARTMENT" className="bg-[#1a1a2e]">DEPARTMENT-SPECIFIC</option>
                         <option value="TEAM" className="bg-[#1a1a2e]">TEAM-SPECIFIC</option>
                      </select>
                    </div>
                    <div className="space-y-2.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">PRIORITY PROTOCOL</label>
                      <select 
                        value={form.priorityLevel} 
                        onChange={e => setForm({...form, priorityLevel: e.target.value})}
                        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium appearance-none shadow-inner"
                      >
                         <option value="NORMAL" className="bg-[#1a1a2e]">STANDARD</option>
                         <option value="HIGH" className="bg-[#1a1a2e]">PRIORITY</option>
                         <option value="URGENT" className="bg-[#1a1a2e]">CRITICAL</option>
                      </select>
                    </div>
                 </div>
                 {form.targetAudience !== 'COMPANY' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2.5 pt-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">SELECT UNIT</label>
                      <select 
                        value={form.departmentId} 
                        onChange={e => setForm({...form, departmentId: e.target.value})}
                        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium appearance-none shadow-inner"
                      >
                         <option value="" className="bg-[#1a1a2e]">-- SELECT TARGET UNIT --</option>
                         {depts?.map((d: any) => (
                            <option key={d.id} value={d.id} className="bg-[#1a1a2e]">{d.name.toUpperCase()} [{d.type}]</option>
                         ))}
                      </select>
                    </motion.div>
                 )}
              </div>
              <div className="p-8 border-t border-white/5 flex items-center justify-end gap-4">
                 <button onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-black text-slate-400 uppercase tracking-widest hover:text-white transition-colors">Cancel</button>
                 <button 
                   onClick={() => createMutation.mutate(form)}
                   disabled={!form.title || !form.message || createMutation.isPending}
                   className="px-8 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-black uppercase tracking-widest shadow-2xl shadow-indigo-600/30 flex items-center gap-3 hover:bg-indigo-500 disabled:opacity-50 transition-all"
                 >
                   {createMutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                   Broadcast
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
