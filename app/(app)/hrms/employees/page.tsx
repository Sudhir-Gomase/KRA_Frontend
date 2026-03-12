'use client'

import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { employeesApi, departmentsApi, positionsApi } from '@/lib/api'
import {
  Users, Plus, Upload, Download, Search, Filter, MoreVertical,
  Trash2, Edit, Eye, Mail, Phone, Building2, Briefcase, RefreshCw,
  UserPlus, CheckCircle2, XCircle, FileSpreadsheet, Sparkles
} from 'lucide-react'
import { cn, formatDate, getInitials, getStatusBadgeClass, downloadBlob } from '@/lib/utils'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'
import { ModernTable } from '@/components/ui/modern-table'
import type { ColumnsType } from 'antd/es/table'

const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider', getStatusBadgeClass(status))}>
    {status.replace('_', ' ')}
  </span>
)

export default function EmployeesPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editEmp, setEditEmp] = useState<any>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const LIMIT = 20

  const { data, isLoading } = useQuery({
    queryKey: ['employees', search, statusFilter, deptFilter, page],
    queryFn: () => employeesApi.list({
      search: search || undefined,
      status: statusFilter || undefined,
      departmentId: deptFilter || undefined,
      page, limit: LIMIT
    }).then(r => r.data),
    staleTime: 30000,
  })

  const { data: depts } = useQuery({
    queryKey: ['departments-list'],
    queryFn: () => departmentsApi.list({ limit: 100 }).then(r => r.data.data),
  })

  const { data: positions } = useQuery({
    queryKey: ['positions-list'],
    queryFn: () => positionsApi.list({ limit: 100 }).then(r => r.data.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => employeesApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['employees'] }); toast.success('Profile purged from matrix') },
    onError: () => toast.error('Failed to purge profile')
  })

  const employees = data?.data || []
  const meta = data?.meta || {}

  const columns: ColumnsType<any> = [
    {
      title: 'ENTITY',
      key: 'employee',
      render: (_, emp) => (
        <div className="flex items-center gap-4 group cursor-default">
          <div className="relative w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 text-xs font-bold overflow-hidden">
             {emp.avatar ? <img src={emp.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(emp.firstName, emp.lastName)}
          </div>
          <div className="space-y-0.5">
            <div className="font-bold text-[13px] text-slate-900 group-hover:text-primary transition-colors">
              {emp.firstName} {emp.lastName}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">ID: {emp.employeeCode}</span>
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-[9px] font-bold text-primary/70 uppercase">{emp.roles?.[0]?.replace('_', ' ')}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'COMMUNICATION',
      key: 'contact',
      render: (_, emp) => (
        <div className="flex flex-col gap-1.5">
          {emp.email && (
            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
               <Mail className="w-3 h-3 text-slate-400" />
               {emp.email}
            </div>
          )}
          {emp.phone && (
            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
               <Phone className="w-3 h-3 text-slate-400" />
               {emp.phone}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'DEPLOYMENT',
      key: 'deployment',
      render: (_, emp) => (
        <div className="space-y-1.5 text-[10px]">
          <div className="text-slate-900 font-bold uppercase tracking-tight">{emp.department?.name || 'Unassigned'}</div>
          <div className="text-slate-500 font-medium uppercase tracking-wider">{emp.position?.title || 'Active'}</div>
        </div>
      ),
    },
    {
      title: 'SYNCHRONIZED',
      dataIndex: 'dateOfJoining',
      key: 'joined',
      render: (date) => (
        <div className="flex flex-col">
           <span className="text-[11px] font-bold tabular-nums text-slate-900">
             {formatDate(date)}
           </span>
           <span className="text-[8px] font-medium text-slate-400 uppercase mt-0.5">Joined</span>
        </div>
      ),
    },
    {
      title: 'STATUS',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: 'PARAMETERS',
      key: 'actions',
      align: 'right',
      render: (_, emp) => (
        <div className="flex items-center justify-end gap-2">
          <button 
            className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-primary hover:border-primary transition-all flex items-center justify-center bg-white"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button 
            onClick={() => { setEditEmp(emp); setModalOpen(true) }}
            className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-600 transition-all flex items-center justify-center bg-white"
            title="Edit Profile"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button 
            onClick={() => {
              if (confirm(`Archive ${emp.firstName} ${emp.lastName}'s profile?`))
                deleteMutation.mutate(emp.id)
            }}
            className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-600 transition-all flex items-center justify-center bg-white"
            title="Delete Profile"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-10 animate-in pb-12">
      {/* Matrix Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Employee Directory
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Managing <span className="text-slate-900 font-bold">{meta.total || 0}</span> team members
          </p>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
          >
            <Download className="w-4 h-4" /> Export
          </button>
          
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
          >
            <Upload className="w-4 h-4" /> Import
          </button>
 
          <button
            onClick={() => { setEditEmp(null); setModalOpen(true) }}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            Add Employee
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <input
              placeholder="Search by name, ID, or email..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white focus:border-primary/30 transition-all placeholder:text-slate-400"
            />
          </div>
          
          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
              className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/10 cursor-pointer hover:bg-slate-100 transition-colors"
            >
              <option value="">All Statuses</option>
              {['ACTIVE', 'INACTIVE', 'ON_NOTICE', 'TERMINATED'].map(s => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
            
            <select
              value={deptFilter}
              onChange={e => { setDeptFilter(e.target.value); setPage(1) }}
              className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/10 min-w-[180px] cursor-pointer hover:bg-slate-100 transition-colors"
            >
              <option value="">All Departments</option>
              {depts?.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
 
            <button
              onClick={() => { setSearch(''); setStatusFilter(''); setDeptFilter(''); setPage(1) }}
              className="p-3 rounded-xl border border-slate-200 text-slate-500 hover:text-primary hover:bg-slate-50 transition-all shadow-sm bg-white"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Persistence Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <ModernTable
          columns={columns}
          dataSource={employees}
          loading={isLoading}
          rowKey="id"
          pagination={{
            current: page,
            pageSize: LIMIT,
            total: meta.total,
            onChange: (p) => setPage(p),
            showSizeChanger: false,
            className: "cyber-pagination mt-8"
          }}
        />
      </motion.div>
      
      {/* Entity Configuration Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
               <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h2 className="text-xl font-bold text-slate-900">Employee Profile</h2>
                    <p className="text-xs font-medium text-slate-500">Update personnel details</p>
                  </div>
                  <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><XCircle className="w-6 h-6" /></button>
               </div>
               <div className="p-10 text-center space-y-8">
                  <div className="w-16 h-16 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center mx-auto">
                     <Users className="w-8 h-8 text-primary" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-slate-600 font-medium text-base">
                      The employee management interface is currently being optimized for a better experience.
                    </p>
                    <p className="text-slate-400 text-sm">
                      {editEmp ? `Managing profile for ${editEmp.firstName} ${editEmp.lastName}` : 'Adding new team member'}
                    </p>
                  </div>
                  <div className="pt-4">
                    <button 
                      onClick={() => setModalOpen(false)} 
                      className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-sm shadow-sm hover:bg-primary/90 transition-all"
                    >
                      Close Interface
                    </button>
                  </div>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}


