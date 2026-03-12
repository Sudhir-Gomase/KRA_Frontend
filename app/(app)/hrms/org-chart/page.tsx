'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { employeesApi } from '@/lib/api'
import { Network, Users, ChevronDown, ChevronRight, User, Building2, Briefcase, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/glass-card'

function OrgNode({ node, depth = 0, onProfileClick }: { node: any; depth: number; onProfileClick: (n: any) => void }) {
  const [isExpanded, setIsExpanded] = useState(depth < 2)
  const hasChildren = node.children && node.children.length > 0

  const levelColors: any = {
    CEO: 'from-amber-500 to-orange-600',
    CXO: 'from-indigo-500 to-violet-600',
    MANAGER: 'from-blue-500 to-indigo-600',
    Employee: 'from-emerald-500 to-teal-600'
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex flex-col items-center">
        {/* Connector Line above (except for CEO) */}
        {depth > 0 && <div className="w-px h-6 bg-white/10" />}
        
        {/* The Card */}
        <motion.div 
          onClick={() => onProfileClick(node)}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className={cn(
            "relative group p-6 bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl w-72 text-center cursor-pointer overflow-hidden transition-all duration-300",
            isExpanded && depth > 0 && "after:content-[''] after:absolute after:top-full after:left-1/2 after:w-px after:h-8 after:bg-white/10",
            node.position?.level === 'CEO' ? "border-t-amber-500 shadow-amber-500/10" :
            node.position?.level === 'CXO' ? "border-t-indigo-500 shadow-indigo-500/10" : 
            "border-t-blue-500 shadow-blue-500/10"
        )}>
           <div className={cn(
               "absolute -top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[9px] font-black text-white shadow-xl uppercase tracking-widest whitespace-nowrap z-10",
               levelColors[node.position?.level] || levelColors.Employee
           )}>
               {node.position?.level || 'Employee'}
           </div>
           
           <div className="mt-2 mb-3 mx-auto w-14 h-14 rounded-full bg-slate-800 border-2 border-white/10 shadow-inner flex items-center justify-center overflow-hidden">
             {node.avatar ? (
                <img src={node.avatar} className="w-full h-full object-cover" />
             ) : (
                <User className="w-7 h-7 text-indigo-400" />
             )}
           </div>

           <h3 className="font-bold text-sm text-white truncate">{node.firstName} {node.lastName}</h3>
           <p className="text-xs text-slate-400 flex items-center justify-center gap-1 mt-0.5">
             <Briefcase className="w-3 h-3" />
             {node.position?.title || 'No Title'}
           </p>
           
           {node.orgInfo && (
             <div className="mt-2 space-y-1">
                {node.orgInfo.division && (
                  <div className="flex items-center justify-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-500/10 text-[9px] font-black text-indigo-400 uppercase tracking-widest border border-indigo-500/20">
                    <Building2 className="w-2.5 h-2.5" />
                    <span>{node.orgInfo.division}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-1">
                    {node.orgInfo.department && (
                      <span className="px-1.5 py-0.5 rounded bg-white/5 text-slate-500 text-[8px] font-bold border border-white/5 uppercase truncate">
                         {node.orgInfo.department}
                      </span>
                    )}
                    {(node.orgInfo.team || node.orgInfo.subteam) && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-bold border border-emerald-500/20 uppercase truncate">
                        {node.orgInfo.subteam || node.orgInfo.team}
                      </span>
                    )}
                </div>
             </div>
           )}

           <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-center gap-4">
             <div className="flex flex-col items-center">
               <span className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">Reports</span>
               <span className="text-xs font-black text-white">{node._count?.reportees || 0}</span>
             </div>
             {hasChildren && (
               <button 
                onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
                className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
               >
                 {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
               </button>
             )}
           </div>
        </motion.div>
      </div>

      {/* Children Container */}
      {isExpanded && hasChildren && (
        <div className="flex gap-8 mt-12 relative">
          {/* Horizontal connecting line */}
          {node.children.length > 1 && (
             <div className="absolute top-0 left-[calc(144px)] right-[calc(144px)] h-px bg-white/10" />
          )}
          {node.children.map((child: any) => (
            <OrgNode key={child.id} node={child} depth={depth + 1} onProfileClick={onProfileClick} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function OrgChartPage() {
  const [selectedNode, setSelectedNode] = useState<any>(null)
  
  const { data: tree, isLoading } = useQuery({
    queryKey: ['org-tree'],
    queryFn: () => employeesApi.orgTree().then(r => r.data.data)
  })

  return (
    <div className="space-y-10">
      <div className="pb-8 border-b border-white/5 flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Network className="w-8 h-8 text-indigo-400" /> Organizational Chart
          </h1>
          <p className="text-slate-500 text-sm font-medium">Hierarchical visualization of the personnel structure.</p>
        </div>
        <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest border border-indigo-500/20 shadow-inner">
                <Users className="w-4 h-4" />
                <span>Scroll horizontally to view structure</span>
            </div>
        </div>
      </div>

      <div className="relative min-h-[700px] flex justify-center p-12 overflow-auto custom-scrollbar bg-[#0a0a14]/20 backdrop-blur-2xl border border-white/5 rounded-[40px] shadow-2xl shadow-black/40">
        {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full scale-150 animate-pulse" />
                  <div className="relative w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center border border-white/10 backdrop-blur-xl shadow-2xl">
                    <Network className="w-10 h-10 text-indigo-400 animate-pulse" />
                  </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <p className="text-xs font-black text-white/40 uppercase tracking-[0.3em] animate-pulse">Processing hierarchy...</p>
                  <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ left: '-100%' }}
                      animate={{ left: '100%' }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      className="absolute top-0 bottom-0 w-1/2 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                    />
                  </div>
                </div>
            </div>
        ) : tree && tree.length > 0 ? (
          <div className="pt-8">
            {tree.map((root: any) => (
              <OrgNode key={root.id} node={root} depth={0} onProfileClick={(n: any) => setSelectedNode(n)} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-24 gap-6">
            <div className="relative">
              <div className="absolute inset-0 bg-rose-500/5 blur-3xl rounded-full scale-150" />
              <div className="relative w-24 h-24 bg-white/5 border border-white/10 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-slate-700" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white tracking-widest uppercase">No members found</h3>
              <p className="text-slate-500 max-w-sm text-sm font-medium leading-relaxed">
                Ensure employees are uploaded and reporting lines are correctly established in the directory.
              </p>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedNode && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNode(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="relative bg-[#14141e]/80 backdrop-blur-3xl border border-white/10 rounded-[40px] w-full max-w-xl shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden"
             >
               <div className="p-10">
                 <div className="flex items-start justify-between mb-10">
                   <div className="flex items-center gap-8">
                     <div className="relative">
                        <div className="absolute -inset-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-[32px] blur-md opacity-30" />
                        <div className="relative w-28 h-28 rounded-[28px] bg-slate-800 border-4 border-white/10 flex items-center justify-center text-white text-4xl font-black shadow-2xl overflow-hidden">
                          {selectedNode.avatar ? <img src={selectedNode.avatar} className="w-full h-full object-cover" /> : selectedNode.firstName?.[0]}
                        </div>
                     </div>
                     <div className="space-y-1">
                       <h2 className="text-3xl font-black text-white tracking-tight">{selectedNode.firstName} {selectedNode.lastName}</h2>
                       <p className="text-lg text-indigo-400 font-bold uppercase tracking-tight">{selectedNode.position?.title}</p>
                       <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-[10px] font-black uppercase tracking-widest mt-2 shadow-inner">
                          {selectedNode.employeeCode}
                       </div>
                     </div>
                   </div>
                   <button 
                    onClick={() => setSelectedNode(null)} 
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all shadow-lg"
                   >
                     <X className="w-6 h-6" />
                   </button>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-6">
                   {[
                      { label: 'Workforce Unit', value: selectedNode.orgInfo?.division || 'General' },
                      { label: 'Primary Dept', value: selectedNode.orgInfo?.department || 'Operations' },
                      { label: 'Direct Reports', value: selectedNode._count?.reportees || 0 },
                      { label: 'Management Level', value: selectedNode.position?.level || 'Employee' }
                   ].map(f => (
                     <div key={f.label} className="p-5 rounded-3xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group shadow-inner">
                        <p className="text-[10px] uppercase font-black text-slate-500 tracking-[0.2em] group-hover:text-indigo-400 transition-colors">{f.label}</p>
                        <p className="mt-2 text-white font-bold text-base tracking-tight">{f.value}</p>
                     </div>
                   ))}
                 </div>
                 
                 <div className="mt-10 flex gap-4">
                    <button className="flex-1 py-4 rounded-[20px] bg-indigo-600 text-white font-black uppercase tracking-widest text-xs hover:bg-indigo-500 transition-all shadow-2xl shadow-indigo-600/30">View Profile</button>
                    <button className="px-8 py-4 rounded-[20px] bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all shadow-xl">Contact</button>
                 </div>
               </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
