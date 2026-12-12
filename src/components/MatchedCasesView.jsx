import React, { useState } from 'react';
import {
  GitCompareArrows,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from './ui';

const CASE_FILTERS = [
  'All',
  'Ready for Verification',
  'Pending Owner Reply',
  'Verified & Reunited',
];

export default function MatchedCasesView({
  matchedCases,
  items,
  onInspectItem,
  onVerifyCase,
}) {
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = matchedCases.filter(
    (c) => statusFilter === 'All' || c.status === statusFilter
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="success" className="mb-2">
            <GitCompareArrows className="h-3.5 w-3.5" />
            <span>Matched Items</span>
          </Badge>
          <h2 className="font-display text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
            Matched Lost &amp; Found Cases
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Lost reports paired automatically with found items on campus.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CASE_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === filter
                  ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/40'
                  : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5">
        {filtered.length === 0 && (
          <div className="nv-card rounded-2xl border-dashed p-10 text-center">
            <p className="text-sm font-medium text-[var(--color-text)]">No matched cases yet.</p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Matched Lost &amp; Found pairs appear here once items are reported.
            </p>
          </div>
        )}
        {filtered.map((matchCase) => {
          const lostItem = items.find((i) => i.id === matchCase.lostItemId) || items[0];
          const isReunited = matchCase.status === 'Verified & Reunited';

          return (
            <div key={matchCase.id} className="nv-card rounded-2xl p-4 sm:p-6">
              {/* Case Header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-text)]">
                    {matchCase.id}
                  </span>
                  <Badge
                    tone={
                      isReunited
                        ? 'success'
                        : matchCase.status === 'Ready for Verification'
                          ? 'primary'
                          : 'warning'
                    }
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {matchCase.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="font-mono text-xs font-bold text-[var(--color-success)]">
                      {matchCase.confidence}% AI Confidence
                    </span>
                    <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-[var(--color-border)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-success)]"
                        style={{ width: `${matchCase.confidence}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Paired Cards Grid */}
              <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
                {/* Lost Report */}
                {lostItem && (
                  <div className="flex gap-3.5 rounded-xl border border-[var(--color-error)]/30 bg-[var(--color-error-bg)]/60 p-3.5">
                    <img
                      src={lostItem.image}
                      alt={lostItem.title}
                      className="h-24 w-32 shrink-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] object-contain p-1"
                    />
                    <div className="flex flex-col justify-between">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-error)]">
                          Lost Report · {lostItem.id}
                        </span>
                        <h3 className="mt-0.5 font-display text-sm font-bold text-[var(--color-text)] sm:text-base">
                          {lostItem.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
                          {lostItem.description}
                        </p>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[var(--color-text-secondary)]">
                        <span className="inline-flex items-center gap-1 text-[var(--color-text)]">
                          <MapPin className="h-3 w-3 text-[var(--color-error)]" />
                          {lostItem.zone}
                        </span>
                        <span>Owner: {lostItem.reporterName}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Center Keyword Bridge */}
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-3 text-center">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--color-primary)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Matched Tags</span>
                  </div>
                  <div className="flex max-w-[180px] flex-wrap justify-center gap-1">
                    {matchCase.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--color-primary)]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  <ArrowRight className="hidden h-4 w-4 text-[var(--color-text-secondary)] lg:block" />
                </div>

                {/* Found Match Summary */}
                <div className="flex flex-col justify-between rounded-xl border border-[var(--color-success)]/30 bg-[var(--color-success-bg)]/60 p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-success)]">
                        Found Match Signal
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-text-secondary)]">
                        <Clock className="h-3 w-3" />
                        {matchCase.foundSummary.time}
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-[var(--color-text)] sm:text-base">
                      {matchCase.foundSummary.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {matchCase.foundSummary.note}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5 text-xs">
                    <span className="text-[var(--color-text-secondary)]">
                      Turned in by <strong className="text-[var(--color-text)]">{matchCase.foundSummary.reportedBy}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      {lostItem && (
                        <button
                          type="button"
                          onClick={() => onInspectItem(lostItem)}
                          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                        >
                          Details
                        </button>
                      )}
                      {!isReunited && (
                        <button
                          type="button"
                          onClick={() => onVerifyCase(matchCase.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-primary)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verify Reunited
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
