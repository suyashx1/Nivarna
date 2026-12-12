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
  ShieldCheck,
  Wrench,
  Lock,
  LogIn,
  LogOut,
  UserPlus,
  BadgeCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'ai', label: 'Ask AI', icon: Bot, group: 'Home' },
  { id: 'ops', label: 'Repairs', icon: Wrench, group: 'Campus Fixes' },
  { id: 'grievances', label: 'Complaints', icon: Lock, group: 'Private' },
  { id: 'matches', label: 'Matches', icon: GitCompareArrows, group: 'Lost & Found' },
  { id: 'browse', label: 'Lost & Found', icon: LayoutGrid, group: 'Lost & Found' },
  { id: 'zones', label: 'Locations', icon: MapPin, group: 'Campus Map' },
];

export default function Navbar({
  activeSection,
  onSelectSection,
  onOpenReport,
  currentRole,
  authUser,
  onOpenSignIn,
  onOpenSignUp,
  onSignOut,
  counts,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !currentRole.allowedSections || currentRole.allowedSections.includes(item.id)
  );

  const handleNavigate = (sectionId) => {
    onSelectSection(sectionId);
    setDrawerOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#060913]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        {/* Left: Burger Button + Nivarna Brand */}
        <div className="flex shrink-0 items-center gap-2.5">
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
            onClick={() => handleNavigate(currentRole.defaultSection || 'ai')}
            className="group flex shrink-0 items-center gap-2 text-left"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-emerald-400 p-[1px] shadow-lg shadow-cyan-500/20">
              <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#080D1B]">
                <Sparkles className="h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
              </div>
            </div>
            <div className="whitespace-nowrap">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold tracking-tight text-white">
                  Nivarna
                </span>
                <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-300 sm:inline-flex">
                  {currentRole.shortLabel}
                </span>
              </div>
              <p className="hidden text-[10px] text-slate-400 sm:block">
                Verified Campus Helpdesk
              </p>
            </div>
          </button>
        </div>

        {/* Center: Role-Filtered Top Notch Section Bar */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1 shadow-inner shadow-black/40 lg:flex"
        >
          {visibleNavItems.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            const badge =
              id === 'matches'
                ? counts.matches
                : id === 'browse'
                  ? counts.openItems
                  : id === 'ops'
                    ? counts.opsOpen
                    : null;

            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? id === 'grievances'
                      ? 'bg-rose-500/20 text-rose-100 ring-1 ring-rose-400/45'
                      : 'bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-cyan-500/10 text-white shadow-sm ring-1 ring-cyan-400/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    isActive
                      ? id === 'grievances'
                        ? 'text-rose-300'
                        : 'text-cyan-300'
                      : 'text-slate-400'
                  }`}
                />
                <span>{label}</span>
                {badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                      isActive ? 'bg-cyan-400/20 text-cyan-200' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Sign In / Sign Up or Verified User Pill + Report */}
        <div className="flex shrink-0 items-center gap-2">
          {authUser ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${authUser.email} (${currentRole.label}) — Click to sign out`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
            >
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt=""
                  className="h-4 w-4 rounded-full object-cover"
                />
              ) : (
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
              )}
              <span className="max-w-[110px] truncate">
                {authUser.displayName || authUser.email}
              </span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenSignIn}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200"
              >
                <LogIn className="h-3.5 w-3.5 text-cyan-300" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={onOpenSignUp}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/25"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Sign Up</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onOpenReport()}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-3 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Report Item</span>
            <span className="sm:hidden">Report</span>
          </button>
        </div>
      </div>

      {/* Responsive Burger Drawer */}
      {drawerOpen && (
        <div className="border-t border-white/10 bg-[#080D1B]/95 px-4 pb-5 pt-4 backdrop-blur-2xl">
          <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[1.5fr_1fr]">
            <div className="grid gap-1.5 sm:grid-cols-2">
              {visibleNavItems.map(({ id, label, icon: Icon, group }) => {
                const isActive = activeSection === id;
                const badge =
                  id === 'matches'
                    ? counts.matches
                    : id === 'browse'
                      ? counts.openItems
                      : id === 'ops'
                        ? counts.opsOpen
                        : null;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNavigate(id)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/35'
                        : 'border border-white/5 bg-white/[0.02] text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-cyan-300" />
                      <span>
                        <span className="block">{label}</span>
                        <span className="block text-[10px] text-slate-400">{group}</span>
                      </span>
                    </span>
                    {badge > 0 && (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-xs text-slate-200">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Account &amp; Role Access
                </p>
                <p className="mt-2 text-sm font-semibold text-white">{currentRole.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {currentRole.summary}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-300">
                <span className="truncate">
                  {authUser ? authUser.email || authUser.displayName : 'Guest session (not signed in)'}
                </span>
                {authUser ? (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
                  >
                    <LogOut className="h-3 w-3" />
                    Sign Out
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenSignIn?.();
                      }}
                      className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/10"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenSignUp?.();
                      }}
                      className="rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      Sign Up
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
