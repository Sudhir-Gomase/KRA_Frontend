'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-white border border-slate-200 rounded-2xl p-6 shadow-sm",
        className
      )}
    >
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}


