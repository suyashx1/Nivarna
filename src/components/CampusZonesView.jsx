import React from 'react';
import { MapPin, Building2, Bot, Shield } from 'lucide-react';
import { CAMPUS_ZONES } from '../data/mockCampusData';

export default function CampusZonesView({ items, onAskAiForZone }) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <MapPin className="h-3.5 w-3.5" />
          <span>Campus Desks &amp; Hotspots</span>
        </div>
        <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
          Campus Zones &amp; Drop-Off Desks
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Click any building to launch Nivarna AI pre-filtered for items reported in that zone.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CAMPUS_ZONES.map((zone) => {
          const liveCount = items.filter((item) => item.zone === zone.name && item.status === 'open').length;

          return (
            <div
              key={zone.id}
              className={`flex flex-col justify-between rounded-2xl border bg-gradient-to-br p-5 backdrop-blur-xl transition hover:-translate-y-0.5 ${zone.accent}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-black/30 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-200">
                    {zone.buildingCode}
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-white">
                    {liveCount} Open {liveCount === 1 ? 'Item' : 'Items'}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  {zone.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                  <Building2 className="h-3.5 w-3.5 text-cyan-300" />
                  {zone.coordinates}
                </p>

                <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Shield className="h-3 w-3 text-emerald-300" />
                    Official Handover Desk
                  </p>
                  <p className="mt-1 text-xs text-slate-200">{zone.deskLocation}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAskAiForZone(zone.name)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-xs font-semibold text-white transition hover:bg-cyan-400 hover:text-slate-950"
              >
                <Bot className="h-4 w-4" />
                Ask AI About {zone.shortName}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
