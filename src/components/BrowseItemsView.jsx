import React, { useState, useMemo } from 'react';
import { Search, MapPin, Clock, ArrowUpRight, Filter } from 'lucide-react';
import { CAMPUS_ZONES, ITEM_CATEGORIES } from '../data/mockCampusData';

export default function BrowseItemsView({ items, onInspectItem }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // all | lost | found | claimed
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter === 'claimed' && item.status !== 'claimed') return false;
      if ((typeFilter === 'lost' || typeFilter === 'found') && item.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (zoneFilter !== 'All' && item.zone !== zoneFilter) return false;
      if (!q) return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.zone.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [items, searchTerm, typeFilter, categoryFilter, zoneFilter]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
            Lost &amp; Found Items
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Browse all lost, found, and returned items on campus.
          </p>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'lost', label: 'Lost' },
            { id: 'found', label: 'Found' },
            { id: 'claimed', label: 'Claimed' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                typeFilter === tab.id
                  ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                  : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="nv-card mb-6 grid gap-3 rounded-2xl p-3.5 md:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by item name, color, keyword, or ID (e.g. bottle, NIV-1042)..."
            className="nv-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-[var(--color-text-secondary)]" />
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            aria-label="Filter by campus zone"
            className="nv-input w-full rounded-xl px-3 py-2.5 text-sm md:w-52"
          >
            <option value="All">All Campus Zones</option>
            {CAMPUS_ZONES.map((z) => (
              <option key={z.id} value={z.name}>
                {z.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mb-6 flex flex-wrap gap-2">
        {ITEM_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              categoryFilter === cat
                ? 'border border-[var(--color-primary)]/40 bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <div className="nv-card rounded-2xl border-dashed p-10 text-center">
          <p className="text-sm text-[var(--color-text)]">
            {items.length === 0
              ? 'No lost or found items reported yet.'
              : 'No campus items match those filters.'}
          </p>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setTypeFilter('all');
                setCategoryFilter('All');
                setZoneFilter('All');
              }}
              className="mt-3 rounded-xl border border-[var(--color-primary)]/35 bg-[var(--color-primary-soft)] px-4 py-2 text-xs font-semibold text-[var(--color-primary)]"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="nv-card group flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)]"
            >
              <div className="relative h-48 w-full overflow-hidden bg-[var(--color-surface-elevated)]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      item.type === 'lost'
                        ? 'bg-[var(--color-error-bg)] text-[var(--color-error)] ring-1 ring-[var(--color-error)]/30'
                        : 'bg-[var(--color-success-bg)] text-[var(--color-success)] ring-1 ring-[var(--color-success)]/30'
                    }`}
                  >
                    {item.type}
                  </span>
                  {item.status === 'claimed' && (
                    <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/35">
                      Claimed
                    </span>
                  )}
                </div>
                <span className="absolute bottom-2.5 right-2.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)]/95 px-2 py-0.5 font-mono text-[10px] text-[var(--color-text-secondary)]">
                  {item.id}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="text-[11px] font-semibold text-[var(--color-primary)]">
                    {item.category}
                  </span>
                  <h3 className="mt-0.5 font-display text-base font-bold text-[var(--color-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-3">
                  <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
                    <span className="inline-flex items-center gap-1 text-[var(--color-text)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      {item.zone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {item.reportedAt}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectItem(item)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] py-2 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                  >
                    <span>View Information</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
