import React from 'react';
import { X, MapPin, Clock, User, Mail, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Badge } from './ui';

export default function ItemDetailModal({ item, canManage = false, onClose, onMarkClaimed }) {
  if (!item) return null;

  const isClaimed = item.status === 'claimed';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="nv-card max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl shadow-2xl">
        <div className="relative h-60 bg-[var(--color-surface-elevated)] sm:h-72">
          <img src={item.image} alt={item.title} className="h-full w-full object-contain p-4" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 text-[var(--color-text)] hover:border-[var(--color-primary)]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-6 flex items-center gap-2">
            <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs text-[var(--color-text)]">
              {item.id}
            </span>
            <Badge tone={item.type === 'lost' ? 'danger' : 'success'} className="uppercase">
              {item.type}
            </Badge>
            {isClaimed && (
              <Badge tone="primary" className="uppercase">
                Claimed
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-5 p-6">
          <div>
            <h2 id="detail-modal-title" className="font-display text-2xl font-extrabold text-[var(--color-text)]">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {item.description}
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Campus Location
                </p>
                <p className="text-sm font-semibold text-[var(--color-text)]">{item.zone}</p>
                <p className="text-xs text-[var(--color-text-secondary)]">{item.spotDetail}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Reported
                </p>
                <p className="text-sm font-semibold text-[var(--color-text)]">{item.reportedAt}</p>
                <p className="text-xs text-[var(--color-text-secondary)]">Category: {item.category}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Reporter
                </p>
                <p className="text-sm font-semibold text-[var(--color-text)]">{item.reporterName}</p>
                <p className="text-xs text-[var(--color-text-secondary)]">{item.reporterRole}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Handover / Contact
                </p>
                <p className="text-sm font-medium text-[var(--color-primary)]">{item.contactHint}</p>
              </div>
            </div>
          </div>

          {isClaimed ? (
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-success)]/35 bg-[var(--color-success-bg)] p-4 text-sm text-[var(--color-success)]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Marked as Reunited / Claimed</p>
                <p className="text-xs opacity-90">
                  Recorded in Firebase &amp; verified by item reporter or campus staff.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-xs text-[var(--color-text-secondary)]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>
                  {item.type === 'lost'
                    ? 'Found this item? Notify the owner or drop it at the campus desk.'
                    : 'Is this yours? Verify an identifying detail to claim pickup.'}
                </span>
              </div>
              {canManage ? (
                <button
                  type="button"
                  onClick={() => onMarkClaimed(item.id)}
                  className="shrink-0 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)]"
                >
                  {item.type === 'lost' ? 'I Found This — Mark Match' : 'Claim This Item'}
                </button>
              ) : (
                <span className="shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[11px] text-[var(--color-text-secondary)]">
                  Contact desk or owner to verify claim
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
