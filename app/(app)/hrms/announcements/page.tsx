'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { announcementsApi, departmentsApi } from '@/lib/api'
import { Megaphone, Plus, Calendar, Bell, Shield, Users, Building, Info, AlertTriangle, Trash2, CheckCircle2, X, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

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
      <div className="flex items-center justify-between pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-3">
            <Megaphone className="w-6 h-6 text-primary" /> Announcements
          </h1>
          <p className="text-slate-500 text-sm">Company and department level updates for employees.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" /> New announcement
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="h-48 rounded-[32px] bg-white/5 animate-pulse border border-white/5" />
            ))
        ) : announcements?.length > 0 ? (
          announcements.map((a: any) => (
            <div 
              key={a.id} 
              className="group relative bg-white border border-slate-200 rounded-xl p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200 overflow-hidden"
            >
              <div className="relative z-10 flex items-start justify-between">
                <div className="flex items-start gap-6">
                  <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 mt-1">
                    {getPriorityIcon(a.priorityLevel)}
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-base text-slate-900">{a.title}</h3>
                        <span className={cn(
                            "text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide border",
                            a.priorityLevel === 'URGENT' ? "bg-rose-50 border-rose-200 text-rose-700" :
                            a.priorityLevel === 'HIGH' ? "bg-amber-50 border-amber-200 text-amber-700" :
                            "bg-slate-50 border-slate-200 text-slate-700"
                        )}>
                          {a.priorityLevel === 'URGENT' ? 'CRITICAL' : a.priorityLevel === 'HIGH' ? 'PRIORITY' : 'STANDARD'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1.5 leading-none"><Calendar className="w-3.5 h-3.5" /> {new Date(a.publishDate).toLocaleDateString()}</span>
                        <div className="h-1 w-1 rounded-full bg-slate-300" />
                        <span className="flex items-center gap-1.5 leading-none"><Shield className="w-3.5 h-3.5" /> {a.author?.firstName} {a.author?.lastName}</span>
                        <div className="h-1 w-1 rounded-full bg-slate-300" />
                        <span className="flex items-center gap-1.5 leading-none">
                          {a.targetAudience === 'COMPANY' ? <Users className="w-3.5 h-3.5" /> : <Building className="w-3.5 h-3.5" />}
                          {a.targetAudience} {a.department?.name ? `(${a.department.name})` : ''}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap max-w-4xl">
                      {a.message}
                    </div>
                  </div>
                </div>
                <button 
                    onClick={() => { if(confirm('Remove this broadcast?')) deleteMutation.mutate(a.id) }}
                    className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-16 text-center bg-white border border-dashed border-slate-200 rounded-2xl flex flex-col items-center gap-4">
             <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center">
                <Megaphone className="w-8 h-8 text-slate-400" />
             </div>
             <div className="space-y-2">
               <h3 className="font-semibold text-slate-900 text-base">No announcements yet</h3>
               <p className="text-slate-500 text-sm max-w-sm mx-auto">
                 Initialize your first organization-wide communication to keep the team synched.
               </p>
             </div>
          </div>
        )}
      </div>

      {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
            <div 
              className="relative bg-white border border-slate-200 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between p-8 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight uppercase">New announcement</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-700 transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-8 space-y-6">
                 <div className="space-y-2.5">
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Title</label>
                   <input 
                     type="text" value={form.title} 
                     onChange={e => setForm({...form, title: e.target.value})}
                     placeholder="Enter concise headline"
                     className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/40 transition-all font-medium" 
                   />
                 </div>
                 <div className="space-y-2.5">
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Message</label>
                   <textarea 
                     rows={4} value={form.message} 
                     onChange={e => setForm({...form, message: e.target.value})}
                     placeholder="Detailed message content..."
                     className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/40 transition-all font-medium resize-none" 
                   />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Target audience</label>
                      <select 
                        value={form.targetAudience} 
                        onChange={e => setForm({...form, targetAudience: e.target.value})}
                        className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium"
                      >
                         <option value="COMPANY">Organization-wide</option>
                         <option value="DEPARTMENT">Department-specific</option>
                         <option value="TEAM">Team-specific</option>
                      </select>
                    </div>
                    <div className="space-y-2.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Priority</label>
                      <select 
                        value={form.priorityLevel} 
                        onChange={e => setForm({...form, priorityLevel: e.target.value})}
                        className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium"
                      >
                         <option value="NORMAL">Standard</option>
                         <option value="HIGH">Priority</option>
                         <option value="URGENT">Critical</option>
                      </select>
                    </div>
                 </div>
                 {form.targetAudience !== 'COMPANY' && (
                    <div className="space-y-2.5 pt-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Target unit</label>
                      <select 
                        value={form.departmentId} 
                        onChange={e => setForm({...form, departmentId: e.target.value})}
                        className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium"
                      >
                         <option value="">-- Select target unit --</option>
                         {depts?.map((d: any) => (
                            <option key={d.id} value={d.id}>{d.name} [{d.type}]</option>
                         ))}
                      </select>
                    </div>
                 )}
              </div>
              <div className="p-8 border-t border-slate-100 flex items-center justify-end gap-4">
                 <button onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-slate-700 transition-colors">Cancel</button>
                 <button 
                   onClick={() => createMutation.mutate(form)}
                   disabled={!form.title || !form.message || createMutation.isPending}
                   className="px-8 py-3 rounded-2xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-sm flex items-center gap-3 hover:bg-primary/90 disabled:opacity-50 transition-all"
                 >
                   {createMutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                   Broadcast
                 </button>
              </div>
            </div>
          </div>
        )}
    </div>
  )
}
