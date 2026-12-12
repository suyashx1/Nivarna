import React from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110',
  secondary:
    'border border-cyan-400/35 bg-[#0B1224] text-cyan-100 hover:border-cyan-400/60 hover:bg-cyan-400/15',
  danger:
    'bg-rose-500 text-white shadow-lg shadow-rose-500/20 hover:bg-rose-400',
  ghost:
    'border border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10 hover:text-white',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
