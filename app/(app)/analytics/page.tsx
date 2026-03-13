'use client'

import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/lib/api'
import { BarChart3, Users, Briefcase, ArrowUpRight, TrendingUp } from 'lucide-react'

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['hrms-analytics'],
    queryFn: () => analyticsApi.hrmsOverview().then((r) => r.data.data),
  })

  const movement = data?.movement || { hiredThisMonth: 0, leftThisMonth: 0 }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BarChart3 className="h-4 w-4 text-primary" />
            <span>Analytics</span>
          </div>
          <h1 className="mt-1 text-xl font-semibold text-slate-900">People analytics</h1>
          <p className="mt-1 text-xs text-slate-500">
            Lightweight overview of headcount, leadership, and movements across your organization.
          </p>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total organization units</span>
            <Briefcase className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {isLoading ? '—' : data?.totalOrgUnits ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total employees</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {isLoading ? '—' : data?.total ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Active: <span className="font-medium text-slate-900">{data?.active ?? 0}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Leadership team</span>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {isLoading ? '—' : data?.leadershipTeamCount ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Reports directly into the CEO.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>CXO headcount</span>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {isLoading ? '—' : data?.cxoCount ?? 0}
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
            <span>Employee movement (this month)</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
              <p className="text-[11px] uppercase text-emerald-700">Hired</p>
              <p className="mt-1 text-xl font-semibold text-emerald-900">
                {isLoading ? '—' : movement.hiredThisMonth}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3">
              <p className="text-[11px] uppercase text-rose-700">Exited</p>
              <p className="mt-1 text-xl font-semibold text-rose-900">
                {isLoading ? '—' : movement.leftThisMonth}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
            <span>Recent joiners (last 30 days)</span>
          </div>
          <div className="space-y-1.5 text-xs">
            {isLoading ? (
              <p className="text-slate-500">Loading…</p>
            ) : data?.recentJoiners?.length ? (
              data.recentJoiners.slice(0, 6).map((p: any) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-slate-900">
                        {p.firstName} {p.lastName}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {p.department?.name || 'Unassigned'}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500">No joiners in the last 30 days.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

