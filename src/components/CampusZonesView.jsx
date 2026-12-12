import React from 'react';
import { MapPin, Building2, Bot, Shield } from 'lucide-react';
import { CAMPUS_ZONES } from '../data/mockCampusData';
import { Badge } from './ui';

export default function CampusZonesView({ items, onAskAiForZone }) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Badge tone="primary" className="mb-2">
          <MapPin className="h-3.5 w-3.5" />
          <span>Campus Locations</span>
        </Badge>
        <h2 className="font-display text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
          Campus Desks &amp; Locations
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Pick any building to check items reported there.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CAMPUS_ZONES.map((zone) => {
          const liveCount = items.filter((item) => item.zone === zone.name && item.status === 'open').length;

          return (
            <div
              key={zone.id}
              className="nv-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--color-primary)]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)]">
                    {zone.buildingCode}
                  </span>
                  <Badge tone={liveCount > 0 ? 'primary' : 'neutral'}>
                    {liveCount} Open {liveCount === 1 ? 'Item' : 'Items'}
                  </Badge>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold text-[var(--color-text)]">
                  {zone.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                  <Building2 className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  {zone.coordinates}
                </p>

                <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-success)]">
                    <Shield className="h-3 w-3" />
                    Official Handover Desk
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text)]">{zone.deskLocation}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAskAiForZone(zone.name)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] py-2.5 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)]"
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
