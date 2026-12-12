import React from 'react';
import { X, MapPin, Clock, User, Mail, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function ItemDetailModal({ item, canManage = false, onClose, onMarkClaimed }) {
  if (!item) return null;

  const isClaimed = item.status === 'claimed';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0A1020] shadow-2xl">
        <div className="relative h-60 bg-slate-950 sm:h-72">
          <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1020] via-transparent to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 rounded-xl border border-white/15 bg-black/60 p-2 text-slate-200 backdrop-blur-md hover:bg-black/80"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-6 flex items-center gap-2">
            <span className="rounded-lg border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-xs text-slate-200">
              {item.id}
            </span>
            <span
              className={`rounded-full px-3 py-1 font-mono text-xs font-semibold uppercase ${
                item.type === 'lost'
                  ? 'bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/40'
                  : 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40'
              }`}
            >
              {item.type}
            </span>
            {isClaimed && (
              <span className="rounded-full bg-cyan-500/20 px-3 py-1 font-mono text-xs font-semibold uppercase text-cyan-200 ring-1 ring-cyan-400/40">
                Claimed
              </span>
            )}
          </div>
        </div>

        <div className="space-y-5 p-6">
          <div>
            <h2 id="detail-modal-title" className="font-display text-2xl font-extrabold text-white">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.description}</p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Campus Location</p>
                <p className="text-sm font-semibold text-white">{item.zone}</p>
                <p className="text-xs text-slate-400">{item.spotDetail}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Reported</p>
                <p className="text-sm font-semibold text-white">{item.reportedAt}</p>
                <p className="text-xs text-slate-400">Category: {item.category}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Reporter</p>
                <p className="text-sm font-semibold text-white">{item.reporterName}</p>
                <p className="text-xs text-slate-400">{item.reporterRole}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Handover / Contact</p>
                <p className="text-sm font-medium text-cyan-200">{item.contactHint}</p>
              </div>
            </div>
          </div>

          {isClaimed ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-sm text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-semibold">Marked as Reunited / Claimed</p>
                <p className="text-xs text-emerald-300/80">
                  In production, this sends a Firebase notification &amp; verification pin to both
                  students.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-cyan-400/20 bg-cyan-500/5 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-xs text-slate-300">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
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
                  className="shrink-0 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
                >
                  {item.type === 'lost' ? 'I Found This — Mark Match' : 'Claim This Item'}
                </button>
              ) : (
                <span className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-slate-300">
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
