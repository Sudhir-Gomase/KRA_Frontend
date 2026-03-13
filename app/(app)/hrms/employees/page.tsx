'use client'

import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { employeesApi, departmentsApi, positionsApi } from '@/lib/api'
import {
  Users, Plus, Upload, Download, Search, Filter, MoreVertical,
  Trash2, Edit, Eye, Mail, Phone, Building2, Briefcase, RefreshCw,
  UserPlus, CheckCircle2, XCircle, FileSpreadsheet, Sparkles
} from 'lucide-react'
import { cn, formatDate, getInitials, getStatusBadgeClass, downloadBlob } from '@/lib/utils'
import toast from 'react-hot-toast'
import { GlassCard } from '@/components/ui/glass-card'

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
  const [selectedEmp, setSelectedEmp] = useState<any>(null)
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

  const searchParams = useSearchParams()
  const focusId = searchParams.get('focus')

  // अगर URL से focus id आये तो उसी employee का profile auto-open करें
  useEffect(() => {
    if (!focusId || !employees.length) return
    const emp = employees.find((e: any) => e.id === focusId)
    if (emp) {
      setSelectedEmp(emp)
      setModalOpen(true)
    }
  }, [focusId, employees])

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
            onClick={async () => {
              try {
                const res = await employeesApi.export({
                  search: search || undefined,
                  status: statusFilter || undefined,
                  departmentId: deptFilter || undefined,
                })
                downloadBlob(res.data, 'employees.xlsx')
              } catch {
                toast.error('Export failed')
              }
            }}
          >
            <Download className="w-4 h-4" /> Export
          </button>
          
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
            onClick={() => fileRef.current?.click()}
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

      {/* Employees Table - simple, fast HTML table */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Employee</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Contact</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Department / Role</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Joined</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp: any) => (
                <tr key={emp.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 text-xs font-bold overflow-hidden">
                        {emp.avatar ? <img src={emp.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(emp.firstName, emp.lastName)}
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[13px] text-slate-900">
                          {emp.firstName} {emp.lastName}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500">
                          <span className="uppercase tracking-wider">ID: {emp.employeeCode}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300" />
                          <span className="uppercase font-semibold text-primary/70">{emp.roles?.[0]?.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1 text-[11px] text-slate-600">
                      {emp.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{emp.email}</span>
                        </div>
                      )}
                      {emp.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{emp.phone}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[11px]">
                    <div className="font-semibold text-slate-900 uppercase tracking-tight">
                      {emp.department?.name || 'Unassigned'}
                    </div>
                    <div className="text-slate-500 font-medium uppercase tracking-wider">
                      {emp.position?.title || 'Active'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[11px]">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatDate(emp.dateOfJoining)}
                      </span>
                      <span className="text-[9px] text-slate-400 uppercase mt-0.5">Joined</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[11px]">
                    <StatusBadge status={emp.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-primary hover:border-primary transition-colors bg-white"
                        title="View Details"
                        onClick={() => {
                          setSelectedEmp(emp)
                          setModalOpen(true)
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { setSelectedEmp(emp); setModalOpen(true) }}
                        className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-600 transition-colors bg-white"
                        title="Edit Profile"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Archive ${emp.firstName} ${emp.lastName}'s profile?`))
                            deleteMutation.mutate(emp.id)
                        }}
                        className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-600 transition-colors bg-white"
                        title="Delete Profile"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    No employees found for current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Simple pagination */}
        {meta.total > LIMIT && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
            <span>
              Page {page} of {Math.ceil((meta.total || 0) / LIMIT) || 1}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 bg-white"
              >
                Previous
              </button>
              <button
                disabled={page >= Math.ceil((meta.total || 0) / LIMIT)}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 bg-white"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </GlassCard>
      
      {/* Hidden file input for import */}
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          try {
            await employeesApi.bulkUpload(file)
            toast.success('Employees imported')
            qc.invalidateQueries({ queryKey: ['employees'] })
          } catch {
            toast.error('Import failed')
          } finally {
            e.target.value = ''
          }
        }}
      />

      {/* Employee full profile modal */}
      {modalOpen && selectedEmp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 text-sm font-bold overflow-hidden">
                  {selectedEmp.avatar ? (
                    <img src={selectedEmp.avatar} className="w-full h-full object-cover" />
                  ) : (
                    getInitials(selectedEmp.firstName, selectedEmp.lastName)
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {selectedEmp.firstName} {selectedEmp.lastName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedEmp.position?.title || 'No title'} ·{' '}
                    {selectedEmp.department?.name || 'Unassigned'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Basic details
                  </p>
                  <div className="mt-1 space-y-1.5 text-slate-700">
                    <p>ID: {selectedEmp.employeeCode}</p>
                    <p>Status: {selectedEmp.status}</p>
                    <p>Employment type: {selectedEmp.employmentType || '—'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Contact
                  </p>
                  <div className="mt-1 space-y-1.5 text-slate-700">
                    <p>Email: {selectedEmp.email || '—'}</p>
                    <p>Personal email: {selectedEmp.personalEmail || '—'}</p>
                    <p>Phone: {selectedEmp.phone || '—'}</p>
                    <p>Alternate phone: {selectedEmp.alternatePhone || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Organization
                  </p>
                  <div className="mt-1 space-y-1.5 text-slate-700">
                    <p>Department: {selectedEmp.department?.name || '—'}</p>
                    <p>Position: {selectedEmp.position?.title || '—'}</p>
                    <p>Manager: {selectedEmp.manager
                      ? `${selectedEmp.manager.firstName} ${selectedEmp.manager.lastName}`
                      : '—'}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Dates
                  </p>
                  <div className="mt-1 space-y-1.5 text-slate-700">
                    <p>Joining: {formatDate(selectedEmp.dateOfJoining)}</p>
                    <p>Exit: {formatDate(selectedEmp.dateOfLeaving)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 md:col-span-2">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Location & banking
                </p>
                <div className="mt-1 grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-700">
                  <p>Location: {selectedEmp.location || '—'}</p>
                  <p>City / State: {selectedEmp.city || '—'} {selectedEmp.state || ''}</p>
                  <p>Bank: {selectedEmp.bankName || '—'}</p>
                  <p>Account: {selectedEmp.bankAccount || '—'}</p>
                  <p>IFSC: {selectedEmp.ifscCode || '—'}</p>
                  <p>PAN: {selectedEmp.pan || '—'}</p>
                  <p>Aadhaar: {selectedEmp.aadhaar || '—'}</p>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-6 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


