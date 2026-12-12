import React from 'react';

const TONE_CLASSES = {
  cyan: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
  success: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
  warning: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  danger: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
  indigo: 'border-indigo-400/35 bg-indigo-500/15 text-indigo-200',
  neutral: 'border-white/15 bg-white/5 text-slate-300',
};

export function Badge({ tone = 'cyan', className = '', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium leading-tight ${
        TONE_CLASSES[tone] || TONE_CLASSES.cyan
      } ${className}`}
    >
      {children}
    </span>
  );
}
