import React from 'react';

const TONE_BORDERS = {
  default: 'border-white/10 hover:border-white/20',
  cyan: 'border-cyan-400/25 hover:border-cyan-400/45',
  emerald: 'border-emerald-400/25 hover:border-emerald-400/45',
  amber: 'border-amber-400/25 hover:border-amber-400/45',
  rose: 'border-rose-400/25 hover:border-rose-400/45',
};

export function Card({ tone = 'default', className = '', children, ...rest }) {
  return (
    <div
      className={`rounded-2xl border bg-[#0B1224]/85 shadow-xl shadow-black/25 backdrop-blur-xl transition ${
        TONE_BORDERS[tone] || TONE_BORDERS.default
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
