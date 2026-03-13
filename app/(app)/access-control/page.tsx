'use client'

import { Shield, Search, ChevronDown } from 'lucide-react'

const policyTemplates = [
  { name: 'GDPR Compliance', status: 'Active' },
  { name: 'Standard Manager', status: 'Active' },
  { name: 'Contractor Limited', status: 'Restricted' },
  { name: 'C-Level View', status: 'Active' },
]

const moduleMatrix = [
  {
    section: 'Core employee data',
    rows: [
      { name: 'Personal information', description: 'Contact, address, identifiers', role: 'Admin' },
      { name: 'Job details', description: 'Title, level, salary bands', role: 'Admin' },
      { name: 'Documents', description: 'Contracts, IDs, compliance docs', role: 'Admin' },
    ],
  },
  {
    section: 'Organizational structure',
    rows: [
      { name: 'Hierarchy explorer', description: 'Reporting lines, matrix', role: 'Admin' },
      { name: 'Department config', description: 'Cost centers, heads', role: 'Admin' },
    ],
  },
  {
    section: 'Workflows & finance',
    rows: [
      { name: 'Transfers & promos', description: 'Salary changes, grade moves', role: 'Admin' },
      { name: 'Payroll run', description: 'Disbursements overview', role: 'Admin' },
    ],
  },
]

const auditLog = [
  { actor: 'Alex Rivera', action: 'Updated', target: 'GDPR Compliance template', time: '12 mins ago' },
  { actor: 'System', action: 'Auto‑enforced', target: 'Financial data isolation', time: 'Today, 10:02 AM' },
  { actor: 'John Doe', action: 'Revoked', target: 'Org hierarchy access', time: 'Yesterday, 4:21 PM' },
]

export default function AccessControlPage() {
  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Shield className="w-7 h-7 text-primary" />
            Access control & roles
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Define who can view or manage each HRMS module.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">
            Audit logs
          </button>
          <button className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90">
            Publish policy
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1.4fr)_minmax(0,1fr)] gap-6">
        {/* Left: policy templates */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Policy templates
            </span>
            <button className="text-xs font-semibold text-primary">+ New</button>
          </div>
          <div className="space-y-1">
            {policyTemplates.map((p) => (
              <button
                key={p.name}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900 truncate">{p.name}</span>
                  <span className="text-[10px] font-semibold uppercase text-emerald-600">
                    {p.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Quick search
            </span>
            <div className="relative">
              <input
                placeholder="Search roles or modules…"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/40"
              />
            </div>
          </div>
        </div>

        {/* Middle: matrix */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              HRMS module / function
            </span>
            <button className="inline-flex items-center gap-1 text-xs text-slate-500">
              All roles
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-200 text-sm">
            {moduleMatrix.map((group) => (
              <div key={group.section}>
                <div className="px-4 py-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50">
                  {group.section}
                </div>
                {group.rows.map((row) => (
                  <div key={row.name} className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-slate-900">{row.name}</div>
                      <div className="text-xs text-slate-500">{row.description}</div>
                    </div>
                    <button className="px-3 py-1 rounded-full text-[11px] font-semibold bg-primary text-white">
                      {row.role}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Right: audit log */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Policy audit log
            </span>
            <span className="text-[10px] font-medium text-slate-400 uppercase">Real‑time</span>
          </div>
          <div className="space-y-3 text-xs text-slate-600">
            {auditLog.map((e, idx) => (
              <div key={idx} className="border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
                <div className="font-medium text-slate-800">
                  {e.actor}{' '}
                  <span className="font-normal text-slate-600">{e.action}</span>{' '}
                  <span className="font-semibold">{e.target}</span>
                </div>
                <div className="text-[11px] text-slate-400">{e.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

