import React, { useState } from 'react';
import {
  Sparkles,
  Menu,
  X,
  Bot,
  GitCompareArrows,
  LayoutGrid,
  MapPin,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'ai', label: 'AI Finder', icon: Bot },
  { id: 'matches', label: 'Matched Cases', icon: GitCompareArrows },
  { id: 'browse', label: 'Browse Items', icon: LayoutGrid },
  { id: 'zones', label: 'Campus Zones', icon: MapPin },
];

export default function Navbar({
  activeSection,
  onSelectSection,
  onOpenReport,
  onResetDemo,
  counts,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavigate = (sectionId) => {
    onSelectSection(sectionId);
    setDrawerOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#060913]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Burger Button + Nivarna Brand */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('ai')}
            className="group flex shrink-0 items-center gap-2.5 text-left"
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-emerald-400 p-[1px] shadow-lg shadow-cyan-500/20">
              <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#080D1B]">
                <Sparkles className="h-5 w-5 text-cyan-300 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
              </div>
            </div>
            <div className="whitespace-nowrap">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  Nivarna
                </span>
                <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-300 sm:inline-flex">
                  Campus AI
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                AI Campus Lost &amp; Found
              </p>
            </div>
          </button>
        </div>

        {/* Center: Top Notch Section Bar (Desktop) */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1 shadow-inner shadow-black/40 lg:flex"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            const badge =
              id === 'matches'
                ? counts.matches
                : id === 'browse'
                  ? counts.openItems
                  : null;

            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-cyan-500/10 text-white shadow-sm ring-1 ring-cyan-400/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-cyan-300' : 'text-slate-400'}`} />
                <span>{label}</span>
                {badge !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none ${
                      isActive
                        ? 'bg-cyan-400/20 text-cyan-200'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Backend Status Pill + Report CTA */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div
            title="Frontend boilerplate mode — Gemini API & Firebase backend not wired yet"
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 xl:flex"
          >
            <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
            <span>Mock Index</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenReport()}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-3.5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Report Item</span>
            <span className="sm:hidden">Report</span>
          </button>
        </div>
      </div>

      {/* Responsive Burger Drawer */}
      {drawerOpen && (
        <div className="border-t border-white/10 bg-[#080D1B]/95 px-4 pb-4 pt-3 backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeSection === id;
              const badge =
                id === 'matches'
                  ? counts.matches
                  : id === 'browse'
                    ? counts.openItems
                    : null;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavigate(id)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/35'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-cyan-300" />
                    {label}
                  </span>
                  {badge !== null && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-xs text-slate-200">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="my-1.5 border-t border-white/10" />

            <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Frontend Boilerplate Mode
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setDrawerOpen(false);
                }}
                className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
