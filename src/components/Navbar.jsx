import React, { useState } from 'react';
import {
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
  UserCog,
  RotateCcw,
  BadgeCheck,
} from 'lucide-react';
import NivarnaLogo from './NivarnaLogo';
import { ThemeToggle } from './ui/ThemeToggle';
import { USER_ROLES } from '../data/campusOpsData';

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
  onChangeDemoRole,
  onResetDemo,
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
    <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border)] bg-[var(--color-sidebar)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        {/* Left: Burger Button + Official Nivarna Multicolor Logo */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavigate(currentRole.defaultSection || 'ai')}
            className="group flex shrink-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 transition group-hover:border-[var(--color-primary)]">
              <NivarnaLogo size={28} />
            </div>
            <div className="whitespace-nowrap">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold tracking-tight text-[var(--color-text)]">
                  Nivarna
                </span>
                <span className="hidden rounded-full border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--color-primary)] sm:inline-flex">
                  {currentRole.shortLabel}
                </span>
              </div>
              <p className="hidden text-[10px] text-[var(--color-text-secondary)] sm:block">
                {authUser ? 'Verified Campus Account' : 'Demo Showcase'}
              </p>
            </div>
          </button>
        </div>

        {/* Center: Primary Navigation Tabs */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-1 lg:flex"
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

            const isUrgentTab = id === 'grievances';

            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? isUrgentTab
                      ? 'bg-[var(--color-error-bg)] text-[var(--color-error)] ring-1 ring-[var(--color-error)]/35'
                      : 'bg-[var(--color-primary-soft)] text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/35'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                {badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                      isActive
                        ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Theme Switcher + Demo Role + Auth + Primary Report Action */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle compact className="hidden md:inline-flex" />

          {!authUser && onChangeDemoRole && (
            <div className="hidden items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-2.5 py-1.5 xl:flex">
              <UserCog className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              <select
                aria-label="Demo role preview"
                value={currentRole.id}
                onChange={(e) => onChangeDemoRole(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[var(--color-text)] focus:outline-none"
              >
                {USER_ROLES.map((role) => (
                  <option key={role.id} value={role.id} className="bg-[var(--color-surface)] text-[var(--color-text)]">
                    {role.shortLabel}
                  </option>
                ))}
              </select>
            </div>
          )}

          {authUser ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${authUser.email} (${currentRole.label}) — Click to sign out`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] px-2.5 py-2 text-xs font-semibold text-[var(--color-success)] transition hover:opacity-90"
            >
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt=""
                  className="h-4 w-4 rounded-full object-cover"
                />
              ) : (
                <BadgeCheck className="h-3.5 w-3.5" />
              )}
              <span className="max-w-[100px] truncate">
                {authUser.displayName || authUser.email}
              </span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenSignIn}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-2.5 py-2 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                <LogIn className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={onOpenSignUp}
                className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] px-2.5 py-2 text-xs font-semibold text-[var(--color-primary)] transition hover:opacity-90 sm:inline-flex"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Sign Up</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onOpenReport()}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)] active:scale-[0.98]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Report Item</span>
            <span className="sm:hidden">Report</span>
          </button>
        </div>
      </div>

      {/* Responsive Burger Drawer */}
      {drawerOpen && (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 pb-5 pt-4">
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
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      isActive
                        ? 'border-[var(--color-primary)]/40 bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)]/40'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[var(--color-primary)]" />
                      <span>
                        <span className="block font-semibold">{label}</span>
                        <span className="block text-[10px] text-[var(--color-text-secondary)]">
                          {group}
                        </span>
                      </span>
                    </span>
                    {badge > 0 && (
                      <span className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 font-mono text-xs text-[var(--color-on-primary)]">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {authUser ? 'Account & Role' : 'Theme & Access'}
                  </p>
                  <ThemeToggle />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    {currentRole.label}
                  </p>
                  {!authUser && onChangeDemoRole && (
                    <div className="mt-2 flex items-center gap-2">
                      <select
                        aria-label="Demo role preview in menu"
                        value={currentRole.id}
                        onChange={(e) => onChangeDemoRole(e.target.value)}
                        className="nv-input flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      >
                        {USER_ROLES.map((role) => (
                          <option key={role.id} value={role.id}>
                            View as: {role.label}
                          </option>
                        ))}
                      </select>
                      {onResetDemo && (
                        <button
                          type="button"
                          onClick={onResetDemo}
                          title="Reset Demo Data"
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reset
                        </button>
                      )}
                    </div>
                  )}
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
                    {currentRole.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
                {authUser ? (
                  <>
                    <span className="truncate">{authUser.email || authUser.displayName}</span>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                    >
                      <LogOut className="h-3 w-3" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex w-full gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenSignIn();
                      }}
                      className="flex-1 rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-center text-xs font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenSignUp();
                      }}
                      className="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-center text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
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
