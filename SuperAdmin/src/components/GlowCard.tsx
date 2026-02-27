"use client";

import React from 'react';

interface GlowCardProps {
  children: React.ReactNode;
  variant?: 'original' | 'hue';
  className?: string;
}

export function GlowCard({ children, variant = 'original', className = '' }: GlowCardProps) {
  const gradientColor = variant === 'hue' 
    ? 'oklch(from DodgerBlue 0.3 calc(c / 2) h / 0.4)'
    : 'oklch(from #dd8448 0.3 calc(c / 2) h / 0.4)';
  
  const borderColor = variant === 'hue' ? 'DodgerBlue' : '#dd8448';

  return (
    <div 
      className={`relative rounded-[1.5em] p-[2px] bg-gradient-to-br from-[var(--gradient)] via-[oklch(0.185_0_0)] to-[var(--gradient)] ${className}`}
      style={{
        '--gradient': gradientColor,
      } as React.CSSProperties}
    >
      <div className="relative rounded-[1.5em] overflow-hidden">
        <div 
          className="absolute inset-0 rounded-[1.5em] opacity-30 blur-[32px] -z-10"
          style={{
            background: `linear-gradient(-30deg, oklch(from ${borderColor} l c h), transparent, ${borderColor})`,
          }}
        />
        <div 
          className="absolute inset-0 rounded-[1.5em] border border-white/10"
          style={{
            background: `linear-gradient(-30deg, white, transparent 30%, transparent 70%, white)`,
          }}
        />
        <div className="relative rounded-[1.5em] bg-[oklch(0.145_0_0)] border border-white/5 p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

interface GlassBadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function GlassBadge({ children, className = '' }: GlassBadgeProps) {
  return (
    <div className={`relative inline-flex px-3 py-1.5 rounded-[14px] bg-white/[0.04] hover:bg-white/[0.08] transition-colors ${className}`}>
      <div className="absolute inset-0 rounded-[14px] p-[1px] bg-gradient-to-br from-white/48 via-white/08 to-white/60 pointer-events-none" />
      <span className="relative text-[0.85em] font-bold uppercase tracking-wide text-white/80">
        {children}
      </span>
    </div>
  );
}
