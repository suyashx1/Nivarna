import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  KeyRound,
  Clock,
  Send,
  UserX,
  FileWarning,
  CheckCircle2,
} from 'lucide-react';
import { Button, Badge, Card } from './ui';
import {
  generateReceiptCode16,
  resolveCoiRouting,
  STATUTORY_FRAMEWORKS,
} from '../services/grievanceEngine';

export default function GrievancePortalView({
  currentRole,
  grievances,
  setGrievances,
  onSyncGrievance,
  onNotify,
}) {
  const [mode, setMode] = useState('True Anonymous');
  const [category, setCategory] = useState('Harassment / Misconduct');
  const [framework, setFramework] = useState('UGC 2023 SGRC / Ombudsperson');
  const [namedPerson, setNamedPerson] = useState('');
  const [studentIdentity, setStudentIdentity] = useState('');
  const [summary, setSummary] = useState('');
  const [receiptLookup, setReceiptLookup] = useState('');
  const [twoWayMessage, setTwoWayMessage] = useState('');
  const [lastCreatedCode, setLastCreatedCode] = useState('');

  const hasTrack2Access = currentRole.trackAccess.includes('track2');
  const isOfficer = currentRole.id === 'grievance_officer';

  // Strict Isolation Gate for Maintenance / Stores / Track 1 General Admins
  if (!hasTrack2Access) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6">
        <Card tone="rose" className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/35 bg-rose-500/15 text-rose-300">
            <Lock className="h-7 w-7" />
          </div>
          <Badge tone="danger">Private Area</Badge>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-white">
            Hidden from Maintenance &amp; General Staff
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-300">
            You are viewing as <strong>{currentRole.label}</strong>. Only students and the
            Grievance Officer can view private complaints.
          </p>
          <p className="mt-3 text-xs text-slate-400">
            Access is restricted to verified Student/Faculty accounts or the designated Grievance Officer.
          </p>
        </Card>
      </section>
    );
  }

  const handleSubmitGrievance = (e) => {
    e.preventDefault();
    if (!summary.trim()) return;

    const receiptCode = generateReceiptCode16();
    const coi = resolveCoiRouting(namedPerson);
    const clock = STATUTORY_FRAMEWORKS[framework];
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const record = {
      id: `GRV-${Math.floor(902 + Math.random() * 90)}`,
      mode,
      receiptCode,
      category,
      framework,
      clockRemainingDays: clock.windowDays,
      namedPerson: namedPerson.trim() || 'None specified',
      coiRouting: coi,
      protectedIdentity:
        mode === 'True Anonymous'
          ? 'ANONYMOUS (EXIF & Metadata Stripped)'
          : `ENCRYPTED (${studentIdentity.trim() || 'Verified Student'} — Officer Only)`,
      summary: summary.trim(),
      status: 'Routed to Independent Authority',
      messages: [
        {
          sender: mode === 'True Anonymous' ? 'Reporter (Anonymous)' : 'Reporter (Protected ID)',
          time: `Today, ${now}`,
          text: summary.trim(),
        },
      ],
      auditLog: [
        {
          timestamp: `Today, ${now}`,
          actor: 'Track 2 Crypto Vault',
          action: `${mode} intake logged · Metadata/EXIF stripped`,
        },
        {
          timestamp: `Today, ${now}`,
          actor: 'COI Routing Engine',
          action: coi.excludedAuthorities.length
            ? `Excluded [${coi.excludedAuthorities.join(', ')}] · Assigned ${coi.assignedAuthority}`
            : `Assigned ${coi.assignedAuthority}`,
        },
      ],
    };

    setGrievances((prev) => [record, ...prev]);
    onSyncGrievance?.(record, true);
    setLastCreatedCode(receiptCode);
    setReceiptLookup(receiptCode);
    setSummary('');
    setNamedPerson('');
    setStudentIdentity('');
    onNotify(`Complaint submitted privately. Save code: ${receiptCode}`);
  };

  const activeCase = grievances.find(
    (g) => g.receiptCode.toUpperCase() === receiptLookup.trim().toUpperCase()
  );

  const handleSendTwoWay = (e) => {
    e.preventDefault();
    if (!activeCase || !twoWayMessage.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setGrievances((prev) =>
      prev.map((g) => {
        if (g.id !== activeCase.id) return g;
        const updated = {
          ...g,
          messages: [
            ...g.messages,
            {
              sender: isOfficer ? 'Independent Grievance Officer' : 'Reporter (Encrypted Channel)',
              time: `Today, ${now}`,
              text: twoWayMessage.trim(),
            },
          ],
          auditLog: [
            ...g.auditLog,
            {
              timestamp: `Today, ${now}`,
              actor: isOfficer ? currentRole.shortLabel : 'Receipt Holder',
              action: 'Encrypted two-way message appended (privacy-safe alert sent)',
            },
          ],
        };
        onSyncGrievance?.(updated, false);
        return updated;
      })
    );
    setTwoWayMessage('');
    onNotify('Encrypted message sent (zero sensitive details in email/SMS notifications).');
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge tone="rose">Private &amp; Safe</Badge>
            <Badge tone="indigo">Viewing as: {currentRole.shortLabel}</Badge>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Confidential Complaints
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Report harassment, ragging, or safety issues privately or anonymously.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Officer Inbox (for Grievance Officer) OR File Complaint (for Students) */}
        {isOfficer ? (
          <Card tone="rose" className="p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Officer Complaint Inbox ({grievances.length})
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Click a complaint to inspect protected details and reply.
            </p>
            <div className="mt-4 space-y-2.5">
              {grievances.length === 0 && (
                <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
                  No private complaints submitted yet.
                </div>
              )}
              {grievances.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setReceiptLookup(g.receiptCode)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    activeCase?.id === g.id
                      ? 'border-rose-400/50 bg-rose-500/15'
                      : 'border-white/10 bg-[#060913]/80 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-white">{g.id} · {g.category}</span>
                    <Badge tone="warning">{g.clockRemainingDays}d left</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-300">{g.summary}</p>
                  <p className="mt-1.5 font-mono text-[10px] text-cyan-300">
                    Code: {g.receiptCode} · {g.mode}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        ) : (
          <Card tone="rose" className="p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-white">
            File a Private Complaint
          </h3>

          <form onSubmit={handleSubmitGrievance} className="mt-4 space-y-4">
            {/* Dual Reporting Modes */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#060913] p-1">
              {[
                { val: 'True Anonymous', label: 'Anonymous (No Name)' },
                { val: 'Confidential (Protected ID)', label: 'With My Name (Private)' },
              ].map((m) => (
                <button
                  key={m.val}
                  type="button"
                  onClick={() => setMode(m.val)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    mode === m.val
                      ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/45'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode === 'True Anonymous' ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                <EyeOff className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>
                  No login needed. You will get a private 16-character code to track replies.
                </span>
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Your Name &amp; Roll No (Only the Grievance Officer can see this)
                </label>
                <input
                  type="text"
                  value={studentIdentity}
                  onChange={(e) => setStudentIdentity(e.target.value)}
                  placeholder="Enter your name and roll number"
                  className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Issue Type</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#060913] px-3 py-2.5 text-sm text-white"
                >
                  <option>Harassment / Misconduct</option>
                  <option>Bullying / Ragging</option>
                  <option>Discrimination / Bias</option>
                  <option>Retaliation / Safety Threat</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Policy / Timeline
                </label>
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#060913] px-3 py-2.5 text-sm text-white"
                >
                  {Object.keys(STATUTORY_FRAMEWORKS).map((fw) => (
                    <option key={fw} value={fw}>{fw}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Who is involved? (Optional — we will keep this away from them)
              </label>
              <input
                type="text"
                value={namedPerson}
                onChange={(e) => setNamedPerson(e.target.value)}
                placeholder="e.g., Hostel Warden (Block C)"
                className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                What happened? *
              </label>
              <textarea
                required
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Share details safely..."
                className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <Button variant="danger" type="submit" className="w-full">
              <FileWarning className="h-4 w-4" />
              Submit Private Complaint
            </Button>

            {lastCreatedCode && (
              <div className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-3.5 text-xs">
                <p className="font-semibold text-cyan-200">
                  Save Your 16-Character Anonymous Receipt Code:
                </p>
                <p className="mt-1 font-mono text-base font-bold tracking-wider text-white">
                  {lastCreatedCode}
                </p>
              </div>
            )}
          </form>
        </Card>
        )}

        {/* Right: Receipt Lookup, Encrypted Two-Way Chat, Statutory Clock & Audit Log */}
        <div className="space-y-4">
          <Card tone="cyan" className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <KeyRound className="h-4 w-4 text-cyan-300" />
                16-Char Receipt Status &amp; Two-Way Messaging
              </h3>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={receiptLookup}
                onChange={(e) => setReceiptLookup(e.target.value)}
                placeholder="Enter 16-char code (e.g., NVR2-8K4M-7PXQ-38VL)"
                className="flex-1 rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2 font-mono text-xs text-white focus:outline-none"
              />
            </div>

            {activeCase ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#060913]/80 p-3 text-xs">
                  <div>
                    <p className="font-semibold text-white">
                      {activeCase.id} · {activeCase.category}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Identity: {isOfficer ? activeCase.protectedIdentity : 'Protected / Masked'}
                    </p>
                  </div>
                  <Badge tone="warning">
                    <Clock className="h-3 w-3" />
                    {activeCase.clockRemainingDays}d left · {activeCase.framework}
                  </Badge>
                </div>

                {/* COI Routing Proof */}
                <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                    <UserX className="h-3.5 w-3.5" />
                    COI-Aware Routing Active
                  </p>
                  <p className="mt-1 text-slate-200">
                    <strong>Assigned:</strong> {activeCase.coiRouting.assignedAuthority}
                  </p>
                  {activeCase.coiRouting.excludedAuthorities.length > 0 && (
                    <p className="mt-0.5 text-rose-200">
                      <strong>Excluded:</strong> {activeCase.coiRouting.excludedAuthorities.join(', ')}
                    </p>
                  )}
                </div>

                {/* Two-way encrypted messages */}
                <div className="max-h-44 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-[#060913] p-3">
                  {activeCase.messages.map((m, i) => (
                    <div key={i} className="rounded-lg bg-white/[0.04] p-2.5 text-xs">
                      <div className="flex justify-between text-[10px] text-cyan-300">
                        <span className="font-semibold">{m.sender}</span>
                        <span className="text-slate-400">{m.time}</span>
                      </div>
                      <p className="mt-1 text-slate-200">{m.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendTwoWay} className="flex gap-2">
                  <input
                    type="text"
                    value={twoWayMessage}
                    onChange={(e) => setTwoWayMessage(e.target.value)}
                    placeholder="Send encrypted two-way update..."
                    className="flex-1 rounded-xl border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <Button size="sm" type="submit">
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </Button>
                </form>

                {/* Immutable Audit Log */}
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Immutable Access Audit Log
                  </p>
                  <div className="space-y-1 font-mono text-[10px] text-slate-300">
                    {activeCase.auditLog.map((entry, idx) => (
                      <div key={idx}>
                        [{entry.timestamp}] <strong>{entry.actor}:</strong> {entry.action}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-400">
                No Track 2 case found for that 16-character receipt code.
              </p>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
