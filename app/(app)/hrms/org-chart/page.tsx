'use client'

import { useMemo, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { employeesApi } from '@/lib/api'
import {
  Network,
  Users,
  ChevronDown,
  ChevronRight,
  User,
  Briefcase,
  Search,
  Filter,
  Plus,
  Minus,
  Maximize2,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type OrgNodeType = any

function getFullName(node: OrgNodeType) {
  return [node?.firstName, node?.lastName].filter(Boolean).join(' ') || 'Unnamed'
}

function computeTeamSize(node: OrgNodeType | null): number {
  if (!node) return 0
  const children = node.children || []
  return 1 + children.reduce((sum: number, c: OrgNodeType) => sum + computeTeamSize(c), 0)
}

function OrgNode({
  node,
  depth = 0,
  onSelect,
}: {
  node: OrgNodeType
  depth: number
  onSelect: (n: OrgNodeType) => void
}) {
  const [isExpanded, setIsExpanded] = useState(depth < 1)
  const hasChildren = node.children && node.children.length > 0

  return (
    <div className="flex flex-col items-center">
      {depth > 0 && <div className="h-6 w-px bg-slate-200" />}

      <div
        onClick={() => onSelect(node)}
        className={cn(
          'group relative w-64 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5'
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-50">
            {node.avatar ? (
              <img src={node.avatar} className="h-full w-full object-cover" />
            ) : (
              <User className="h-5 w-5 text-slate-400" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">{getFullName(node)}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
              <Briefcase className="h-3 w-3" />
              {node.position?.title || 'No title'}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
          <div className="text-[11px] text-slate-500">
            <span className="font-medium text-slate-900">{node._count?.reportees || 0}</span>{' '}
            direct reports
          </div>
          {hasChildren && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setIsExpanded((v) => !v)
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {isExpanded && hasChildren && (
        <div className="relative mt-8 flex gap-6">
          {node.children.length > 1 && (
            <div className="absolute left-[72px] right-[72px] top-0 h-px bg-slate-200" />
          )}
          {node.children.map((child: OrgNodeType) => (
            <OrgNode key={child.id} node={child} depth={depth + 1} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function OrgHierarchyPage() {
  const [selectedNode, setSelectedNode] = useState<OrgNodeType | null>(null)
  const [zoom, setZoom] = useState(1)
  const router = useRouter()
  const [isPanning, setIsPanning] = useState(false)
  const panRef = useRef<{ startX: number; startY: number; scrollLeft: number; scrollTop: number } | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const { data: tree, isLoading } = useQuery({
    queryKey: ['org-tree'],
    queryFn: () => employeesApi.orgTree().then((r) => r.data.data),
  })

  const root = tree && tree.length > 0 ? tree[0] : null
  const activeNode = selectedNode
  const footerNode = selectedNode || root

  const activeTeamSize = useMemo(() => computeTeamSize(activeNode), [activeNode])
  const directReports = activeNode?.children || []

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>HQ Home</span>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-700">Global Operations</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Network className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold text-slate-900">Org hierarchy</h1>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Visual view of reporting lines and leadership structure.
          </p>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3">
          <div className="hidden w-full max-w-xs items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500 md:flex">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search employees, documents, or actions..."
              className="h-6 w-full border-0 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
            />
          </div>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              onClick={() => router.push('/hrms/positions')}
            >
              <Briefcase className="h-3.5 w-3.5" />
              Manage positions
            </button>
        </div>
      </header>

      {activeNode ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)]">
          {/* Org canvas */}
          <section className="flex min-h-[540px] flex-col rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Users className="h-4 w-4 text-slate-400" />
              <span>Org structure</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.1).toFixed(2)))}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                onClick={() => setZoom(1)}
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="relative mt-4 flex-1 overflow-auto pb-8 cursor-[grab]"
            onMouseDown={(e) => {
              const target = scrollRef.current
              if (!target) return
              setIsPanning(true)
              panRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                scrollLeft: target.scrollLeft,
                scrollTop: target.scrollTop,
              }
            }}
            onMouseMove={(e) => {
              if (!isPanning || !panRef.current || !scrollRef.current) return
              e.preventDefault()
              const dx = e.clientX - panRef.current.startX
              const dy = e.clientY - panRef.current.startY
              scrollRef.current.scrollLeft = panRef.current.scrollLeft - dx
              scrollRef.current.scrollTop = panRef.current.scrollTop - dy
            }}
            onMouseUp={() => {
              setIsPanning(false)
              panRef.current = null
            }}
            onMouseLeave={() => {
              setIsPanning(false)
              panRef.current = null
            }}
          >
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-xs text-slate-500">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50">
                    <Network className="h-4 w-4 text-primary" />
                  </div>
                  <span>Loading organization hierarchy…</span>
                </div>
              </div>
            ) : root ? (
              <div className="min-w-max pb-4">
                <div
                  className="flex justify-center"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top center',
                    transition: 'transform 150ms ease-out',
                  }}
                >
                  <OrgNode
                    node={root}
                    depth={0}
                    onSelect={(n) =>
                      setSelectedNode((prev) => (prev && prev.id === n.id ? null : n))
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-xs text-slate-500">
                  <User className="h-8 w-8 text-slate-300" />
                  <span>No employees found in this company.</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              Showing reporting structure for{' '}
              <span className="font-medium text-slate-900">
                {footerNode ? getFullName(footerNode) : '—'}
              </span>
            </span>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Manage positions
            </button>
          </div>
          </section>

          {/* Right side detail panel (only when a leader is selected) */}
          <aside className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-50">
                    {activeNode.avatar ? (
                      <img src={activeNode.avatar} className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {getFullName(activeNode)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {activeNode.position?.title || 'No title'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                    Leader
                  </span>
                  <button
                    type="button"
                    aria-label="Close details"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                    onClick={() => setSelectedNode(null)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                <div>
                  <p className="text-[10px] uppercase text-slate-500">Total HC</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{activeTeamSize}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-slate-500">Open roles</p>
                  <p className="mt-1 text-sm font-semibold text-primary">0</p>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <p className="font-medium text-slate-900">Matrix reporting</p>
                  <span className="text-slate-400">{directReports.length} people</span>
                </div>
                {directReports.length > 0 ? (
                  <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/60 p-2">
                    {directReports.slice(0, 4).map((rep: OrgNodeType) => (
                      <div
                        key={rep.id}
                        className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs hover:bg-white"
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-white">
                            <User className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-[11px] font-medium text-slate-900">
                              {getFullName(rep)}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {rep.position?.title || 'Individual contributor'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-[11px] text-slate-500">
                    No matrix reporting defined for this leader yet.
                  </p>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <p className="font-medium text-slate-900">Sub-units</p>
                </div>
                <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/60 p-2 text-xs text-slate-700">
                  {(activeNode.children || []).slice(0, 4).map((child: OrgNodeType) => (
                    <div
                      key={child.id}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-white"
                    >
                      <span className="truncate">{getFullName(child)}</span>
                      <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500">
                        {computeTeamSize(child)}
                      </span>
                    </div>
                  ))}
                  {(activeNode.children || []).length === 0 && (
                    <p className="rounded-lg px-2 py-1.5 text-[11px] text-slate-500">
                      This leader has no sub-units in the org structure.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-1 flex">
                <button
                  type="button"
                  className="inline-flex w-full items-center justify-center rounded-full bg-primary px-3 py-2 text-xs font-medium text-white hover:bg-primary/90"
                  onClick={() => {
                    if (activeNode?.id) {
                      router.push(`/hrms/employees?focus=${activeNode.id}`)
                    }
                  }}
                >
                  View full profile
                </button>
              </div>
            </>
          </aside>
        </div>
      ) : (
        // जब कोई leader select नहीं है, पूरा width org chart के लिए
        <section className="flex min-h-[540px] flex-col rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Users className="h-4 w-4 text-slate-400" />
              <span>Org structure</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.1).toFixed(2)))}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                onClick={() => setZoom(1)}
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative mt-4 flex-1 overflow-auto pb-8">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-xs text-slate-500">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50">
                    <Network className="h-4 w-4 text-primary" />
                  </div>
                  <span>Loading organization hierarchy…</span>
                </div>
              </div>
            ) : root ? (
              <div className="min-w-max pb-4">
                <div
                  className="flex justify-center"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top center',
                    transition: 'transform 150ms ease-out',
                  }}
                >
                  <OrgNode
                    node={root}
                    depth={0}
                    onSelect={(n) =>
                      setSelectedNode((prev) => (prev && prev.id === n.id ? null : n))
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-xs text-slate-500">
                  <User className="h-8 w-8 text-slate-300" />
                  <span>No employees found in this company.</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              Showing reporting structure for{' '}
              <span className="font-medium text-slate-900">
                {footerNode ? getFullName(footerNode) : '—'}
              </span>
            </span>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Manage positions
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
