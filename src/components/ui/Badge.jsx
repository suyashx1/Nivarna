import React from 'react';

const TONE_CLASSES = {
  primary: 'border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  cyan: 'border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  indigo: 'border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  success: 'border-[var(--color-success)]/30 bg-[var(--color-success-bg)] text-[var(--color-success)]',
  warning: 'border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
  danger: 'border-[var(--color-error)]/30 bg-[var(--color-error-bg)] text-[var(--color-error)]',
  neutral: 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)]',
};

export function Badge({ tone = 'primary', className = '', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium leading-tight ${
        TONE_CLASSES[tone] || TONE_CLASSES.primary
      } ${className}`}
    >
      {children}
    </span>
  );
}
