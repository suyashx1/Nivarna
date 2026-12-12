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
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <GitCompareArrows className="h-3.5 w-3.5" />
            <span>Matched Items</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Matched Lost &amp; Found Cases
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Lost reports paired automatically with found items on campus.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CASE_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === filter
                  ? 'bg-cyan-400/20 text-cyan-200 ring-1 ring-cyan-400/40'
                  : 'border border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
            <p className="text-sm text-slate-300">No matched cases yet.</p>
            <p className="mt-1 text-xs text-slate-500">
              Matched Lost &amp; Found pairs appear here once items are reported.
            </p>
          </div>
        )}
        {filtered.map((matchCase) => {
          const lostItem = items.find((i) => i.id === matchCase.lostItemId) || items[0];
          const isReunited = matchCase.status === 'Verified & Reunited';

          return (
            <div
              key={matchCase.id}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 shadow-xl backdrop-blur-xl sm:p-6"
            >
              {/* Case Header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-slate-200">
                    {matchCase.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      isReunited
                        ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/35'
                        : matchCase.status === 'Ready for Verification'
                          ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/35'
                          : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/35'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {matchCase.status}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      {matchCase.confidence}% AI Confidence
                    </span>
                    <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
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
                  <div className="flex gap-3.5 rounded-xl border border-rose-400/20 bg-rose-500/[0.04] p-3.5">
                    <img
                      src={lostItem.image}
                      alt={lostItem.title}
                      className="h-24 w-32 shrink-0 rounded-lg border border-white/10 bg-[#0B162C] object-contain p-1"
                    />
                    <div className="flex flex-col justify-between">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-300">
                          Lost Report · {lostItem.id}
                        </span>
                        <h3 className="mt-0.5 font-display text-sm font-bold text-white sm:text-base">
                          {lostItem.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                          {lostItem.description}
                        </p>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1 text-slate-300">
                          <MapPin className="h-3 w-3 text-rose-300" />
                          {lostItem.zone}
                        </span>
                        <span>Owner: {lostItem.reporterName}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Center Keyword Bridge */}
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#070B16]/70 px-3 py-3 text-center">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Matched Tags</span>
                  </div>
                  <div className="flex max-w-[180px] flex-wrap justify-center gap-1">
                    {matchCase.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  <ArrowRight className="hidden h-4 w-4 text-slate-500 lg:block" />
                </div>

                {/* Found Match Summary */}
                <div className="flex flex-col justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/[0.04] p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Found Match Signal
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        {matchCase.foundSummary.time}
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-white sm:text-base">
                      {matchCase.foundSummary.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {matchCase.foundSummary.note}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
                    <span className="text-slate-400">
                      Turned in by <strong className="text-slate-200">{matchCase.foundSummary.reportedBy}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      {lostItem && (
                        <button
                          type="button"
                          onClick={() => onInspectItem(lostItem)}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200"
                        >
                          Details
                        </button>
                      )}
                      {!isReunited && (
                        <button
                          type="button"
                          onClick={() => onVerifyCase(matchCase.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-1 text-xs font-semibold text-slate-950 transition hover:brightness-110"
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
