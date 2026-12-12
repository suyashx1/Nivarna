import React from 'react';

const TONE_BORDERS = {
  default: 'border-[var(--color-border)]',
  primary: 'border-[var(--color-primary)]/40',
  cyan: 'border-[var(--color-primary)]/40',
  emerald: 'border-[var(--color-success)]/40',
  success: 'border-[var(--color-success)]/40',
  amber: 'border-[var(--color-warning)]/40',
  warning: 'border-[var(--color-warning)]/40',
  rose: 'border-[var(--color-error)]/40',
  danger: 'border-[var(--color-error)]/40',
};

export function Card({ tone = 'default', className = '', children, ...rest }) {
  return (
    <div
      className={`rounded-2xl border bg-[var(--color-surface)] text-[var(--color-text)] transition ${
        TONE_BORDERS[tone] || TONE_BORDERS.default
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
