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
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Lost &amp; Found Items
          </h2>
          <p className="mt-1 text-sm text-slate-400">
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
                  ? 'bg-cyan-400 text-slate-950'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 backdrop-blur-xl md:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by item name, color, keyword, or ID (e.g. bottle, NIV-1042)..."
            className="w-full rounded-xl border border-white/10 bg-[#070B16] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-slate-400" />
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            aria-label="Filter by campus zone"
            className="w-full rounded-xl border border-white/10 bg-[#070B16] px-3 py-2.5 text-sm text-slate-200 focus:border-cyan-400/50 focus:outline-none md:w-52"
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
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              categoryFilter === cat
                ? 'border border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                : 'border border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
          <p className="text-sm text-slate-300">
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
              className="mt-3 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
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
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/40 hover:bg-white/[0.05]"
            >
              <div className="relative h-48 w-full overflow-hidden bg-[#070B16]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow ${
                      item.type === 'lost'
                        ? 'bg-rose-500 text-white'
                        : 'bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {item.type}
                  </span>
                  {item.status === 'claimed' && (
                    <span className="rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 ring-1 ring-cyan-400/40">
                      Claimed
                    </span>
                  )}
                </div>
                <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/65 px-2 py-0.5 font-mono text-[10px] text-slate-300 backdrop-blur">
                  {item.id}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="text-[11px] font-medium text-cyan-300/90">{item.category}</span>
                  <h3 className="mt-0.5 font-display text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 text-slate-200">
                      <MapPin className="h-3.5 w-3.5 text-cyan-400" />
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
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/15 hover:text-cyan-200"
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
