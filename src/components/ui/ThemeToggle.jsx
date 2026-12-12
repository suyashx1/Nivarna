import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../../services/theme';

const OPTIONS = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export function ThemeToggle({ compact = false, className = '' }) {
  const { themePreference, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme setting"
      className={`inline-flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-0.5 ${className}`}
    >
      {OPTIONS.map(({ id, label, icon: Icon }) => {
        const active = themePreference === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            title={`Theme: ${label}`}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
              active
                ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {!compact && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
