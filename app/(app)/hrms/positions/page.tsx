'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { positionsApi } from '@/lib/api'
import { Briefcase, Plus, Trash2, Edit, Shield, RefreshCw, X, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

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
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-primary" />
            Positions
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Maintain a simple list of job titles and hierarchy levels.
          </p>
        </div>
        <button
          onClick={() => { setEditPos(null); setForm({ title: '', level: 'Employee', departmentId: '' }); setModalOpen(true) }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add position
        </button>
      </div>

      {/* Positions table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Positions ({positions?.length || 0})
          </span>
        </div>
        {isLoading ? (
          <div className="p-6 text-sm text-slate-500">Loading positions…</div>
        ) : positions && positions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-4 py-2 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Level
                  </th>
                  <th className="px-4 py-2 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Employees
                  </th>
                  <th className="px-4 py-2 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {positions.map((p: any) => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                          <Briefcase className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{p.title}</span>
                          {p.code && (
                            <span className="text-[11px] text-slate-500 uppercase tracking-wide">
                              {p.code}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium border border-slate-200 bg-slate-50 text-slate-700"
                      >
                        <Shield className="w-3 h-3" />
                        {p.level || 'Employee'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-[13px] text-slate-700">
                      {p._count?.employees ?? p.employeesCount ?? 0}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setEditPos(p); setForm({ title: p.title, level: p.level || 'Employee', departmentId: p.departmentId || '' }); setModalOpen(true) }}
                          className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-primary hover:border-primary transition-colors bg-white"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { if (confirm('Remove position?')) deleteMutation.mutate(p.id) }}
                          className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-600 transition-colors bg-white"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-slate-500">
            No positions found. Start by adding your first position.
          </div>
        )}
      </div>

      {/* Simple modal */}
      {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/40" />
            <div className="relative bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between p-8 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                    {editPos ? 'Modify Rank' : 'Initialize Rank'}
                  </h2>
                  <button onClick={() => setModalOpen(false)} className="p-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-700 transition-all">
                    <X className="w-6 h-6" />
                  </button>
              </div>
              
              <div className="p-8 space-y-8">
                  <div className="space-y-3">
                     <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Position title</label>
                     <input 
                      type="text" value={form.title} 
                      onChange={e => setForm({...form, title: e.target.value})}
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/40 transition-all font-medium" 
                     />
                  </div>
                  
                  <div className="space-y-3">
                     <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Hierarchy band</label>
                     <div className="relative">
                       <select 
                        value={form.level} 
                        onChange={e => setForm({...form, level: e.target.value})}
                        className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium appearance-none"
                       >
                         {['CEO', 'CXO', 'MANAGER', 'Employee'].map(l => (
                           <option key={l} value={l} className="bg-[#1a1a2e]">{l}</option>
                         ))}
                       </select>
                       <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                         <Shield className="w-4 h-4" />
                       </div>
                     </div>
                  </div>
              </div>

              <div className="p-8 border-t border-slate-100 flex items-center justify-end gap-4">
                  <button onClick={() => setModalOpen(false)} className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-slate-700 transition-colors">Cancel</button>
                  <button 
                    onClick={() => mutation.mutate(form)}
                    disabled={!form.title || mutation.isPending}
                    className="px-8 py-3 rounded-2xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-sm flex items-center gap-3 hover:bg-primary/90 disabled:opacity-50 transition-all"
                  >
                    {mutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    Synchronize
                  </button>
              </div>
            </div>
          </div>
        )}
    </div>
  )
}
