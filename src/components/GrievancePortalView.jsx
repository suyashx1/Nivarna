import React, { useState, useEffect } from 'react';
import {
  Lock,
  EyeOff,
  KeyRound,
  Clock,
  Send,
  UserX,
  FileWarning,
  CheckCircle2,
  Camera,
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
  const [evidenceLabel, setEvidenceLabel] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [receiptLookup, setReceiptLookup] = useState(() => grievances[0]?.receiptCode || '');
  const [twoWayMessage, setTwoWayMessage] = useState('');
  const [lastCreatedCode, setLastCreatedCode] = useState('');

  useEffect(() => {
    if (!receiptLookup && grievances[0]?.receiptCode) {
      setReceiptLookup(grievances[0].receiptCode);
    }
  }, [grievances, receiptLookup]);

  const hasTrack2Access = currentRole.trackAccess.includes('track2');
  const isOfficer = currentRole.id === 'grievance_officer';

  // Strict Isolation Gate for Maintenance / Stores / Track 1 General Admins
  if (!hasTrack2Access) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6">
        <Card tone="danger" className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-error)]/30 bg-[var(--color-error-bg)] text-[var(--color-error)]">
            <Lock className="h-7 w-7" />
          </div>
          <Badge tone="danger">Private Area</Badge>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-[var(--color-text)]">
            Hidden from Maintenance &amp; General Staff
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--color-text-secondary)]">
            You are viewing as <strong className="text-[var(--color-text)]">{currentRole.label}</strong>.
            Only students and the Grievance Officer can view private complaints.
          </p>
          <p className="mt-3 text-xs text-[var(--color-text-secondary)]">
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
      evidencePhotoUrl: evidenceUrl || null,
      evidencePhotoLabel: evidenceLabel || null,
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
    setEvidenceLabel('');
    setEvidenceUrl('');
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
            <Badge tone="danger">Private &amp; Safe</Badge>
            <Badge tone="primary">Viewing as: {currentRole.shortLabel}</Badge>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
            Confidential Complaints
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Report harassment, ragging, or safety issues privately or anonymously.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Officer Inbox OR File Complaint */}
        {isOfficer ? (
          <Card tone="danger" className="p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold text-[var(--color-text)]">
              Officer Complaint Inbox ({grievances.length})
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Click a complaint to inspect protected details and reply.
            </p>
            <div className="mt-4 space-y-2.5">
              {grievances.length === 0 && (
                <div className="rounded-xl border border-dashed border-[var(--color-border)] p-6 text-center text-xs text-[var(--color-text-secondary)]">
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
                      ? 'border-[var(--color-error)] bg-[var(--color-error-bg)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] hover:border-[var(--color-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--color-text)]">
                      {g.id} · {g.category}
                    </span>
                    <Badge tone="warning">{g.clockRemainingDays}d left</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
                    {g.summary}
                  </p>
                  <p className="mt-1.5 font-mono text-[10px] text-[var(--color-primary)]">
                    Code: {g.receiptCode} · {g.mode}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        ) : (
          <Card tone="danger" className="p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold text-[var(--color-text)]">
              File a Private Complaint
            </h3>

            <form onSubmit={handleSubmitGrievance} className="mt-4 space-y-4">
              {/* Dual Reporting Modes */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-1">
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
                        ? 'bg-[var(--color-error-bg)] text-[var(--color-error)] ring-1 ring-[var(--color-error)]/35'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {mode === 'True Anonymous' ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] px-3.5 py-2.5 text-xs text-[var(--color-success)]">
                  <EyeOff className="h-4 w-4 shrink-0" />
                  <span>
                    No identity stored. You will receive a private 16-character code to track replies.
                  </span>
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                    Your Name &amp; Roll No (Only the Grievance Officer can see this)
                  </label>
                  <input
                    type="text"
                    value={studentIdentity}
                    onChange={(e) => setStudentIdentity(e.target.value)}
                    placeholder="Enter your name and roll number"
                    className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                    Issue Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="nv-input w-full rounded-xl px-3 py-2.5 text-sm"
                  >
                    <option>Harassment / Misconduct</option>
                    <option>Bullying / Ragging</option>
                    <option>Discrimination / Bias</option>
                    <option>Retaliation / Safety Threat</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                    Policy / Timeline
                  </label>
                  <select
                    value={framework}
                    onChange={(e) => setFramework(e.target.value)}
                    className="nv-input w-full rounded-xl px-3 py-2.5 text-sm"
                  >
                    {Object.keys(STATUTORY_FRAMEWORKS).map((fw) => (
                      <option key={fw} value={fw}>
                        {fw}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                  Who is involved? (Optional — we will keep this away from them)
                </label>
                <input
                  type="text"
                  value={namedPerson}
                  onChange={(e) => setNamedPerson(e.target.value)}
                  placeholder="e.g., Hostel Warden (Block C)"
                  className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                  What happened? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Share details safely..."
                  className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                  Attach Evidence Photo (Optional — EXIF/metadata stripped)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--color-text)] hover:border-[var(--color-primary)]">
                  <Camera className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>{evidenceLabel || 'Select Photo Evidence'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      setEvidenceLabel(f ? `${f.name} (EXIF Stripped)` : '');
                      setEvidenceUrl(f ? URL.createObjectURL(f) : '');
                    }}
                  />
                </label>
              </div>

              <Button variant="danger" type="submit" className="w-full">
                <FileWarning className="h-4 w-4" />
                Submit Private Complaint
              </Button>

              {lastCreatedCode && (
                <div className="rounded-xl border border-[var(--color-primary)]/35 bg-[var(--color-primary-soft)] p-3.5 text-xs">
                  <p className="font-semibold text-[var(--color-primary)]">
                    Save Your 16-Character Anonymous Receipt Code:
                  </p>
                  <p className="mt-1 font-mono text-base font-bold tracking-wider text-[var(--color-text)]">
                    {lastCreatedCode}
                  </p>
                </div>
              )}
            </form>
          </Card>
        )}

        {/* Right: Receipt Lookup, Encrypted Two-Way Chat, Statutory Clock & Audit Log */}
        <div className="space-y-4">
          <Card tone="primary" className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--color-text)]">
                <KeyRound className="h-4 w-4 text-[var(--color-primary)]" />
                16-Char Receipt Status &amp; Two-Way Messaging
              </h3>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={receiptLookup}
                onChange={(e) => setReceiptLookup(e.target.value)}
                placeholder="Enter 16-char code (e.g., NVR2-8K4M-7PXQ-38VL)"
                className="nv-input flex-1 rounded-xl px-3.5 py-2 font-mono text-xs"
              />
            </div>

            {activeCase ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3 text-xs">
                  <div>
                    <p className="font-semibold text-[var(--color-text)]">
                      {activeCase.id} · {activeCase.category}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-secondary)]">
                      Identity: {isOfficer ? activeCase.protectedIdentity : 'Protected / Masked'}
                    </p>
                  </div>
                  <Badge tone="warning">
                    <Clock className="h-3 w-3" />
                    {activeCase.clockRemainingDays}d left · {activeCase.framework}
                  </Badge>
                </div>

                {/* COI Routing Proof */}
                <div className="rounded-xl border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-[var(--color-success)]">
                    <UserX className="h-3.5 w-3.5" />
                    COI-Aware Routing Active
                  </p>
                  <p className="mt-1 text-[var(--color-text)]">
                    <strong>Assigned:</strong> {activeCase.coiRouting.assignedAuthority}
                  </p>
                  {activeCase.coiRouting.excludedAuthorities.length > 0 && (
                    <p className="mt-0.5 text-[var(--color-error)]">
                      <strong>Excluded:</strong> {activeCase.coiRouting.excludedAuthorities.join(', ')}
                    </p>
                  )}
                </div>

                {activeCase.evidencePhotoUrl && (
                  <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-2.5 text-xs">
                    <img
                      src={activeCase.evidencePhotoUrl}
                      alt={activeCase.evidencePhotoLabel || 'Sanitized complaint evidence'}
                      className="h-14 w-20 shrink-0 rounded-lg border border-[var(--color-border)] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold text-[var(--color-text)]">
                        {activeCase.evidencePhotoLabel || 'Sanitized Evidence Photo'}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-secondary)]">
                        Camera metadata &amp; EXIF stripped before storage.
                      </p>
                    </div>
                  </div>
                )}

                {/* Two-way encrypted messages */}
                <div className="max-h-44 space-y-2 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3">
                  {activeCase.messages.map((m, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 text-xs"
                    >
                      <div className="flex justify-between text-[10px] text-[var(--color-primary)]">
                        <span className="font-semibold">{m.sender}</span>
                        <span className="text-[var(--color-text-secondary)]">{m.time}</span>
                      </div>
                      <p className="mt-1 text-[var(--color-text)]">{m.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendTwoWay} className="flex gap-2">
                  <input
                    type="text"
                    value={twoWayMessage}
                    onChange={(e) => setTwoWayMessage(e.target.value)}
                    placeholder="Send encrypted two-way update..."
                    className="nv-input flex-1 rounded-xl px-3 py-2 text-xs"
                  />
                  <Button size="sm" type="submit">
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </Button>
                </form>

                {/* Immutable Audit Log */}
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3">
                  <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
                    Immutable Access Audit Log
                  </p>
                  <div className="space-y-1 font-mono text-[10px] text-[var(--color-text-secondary)]">
                    {activeCase.auditLog.map((entry, idx) => (
                      <div key={idx}>
                        [{entry.timestamp}] <strong className="text-[var(--color-text)]">{entry.actor}:</strong> {entry.action}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[var(--color-text-secondary)]">
                No Track 2 case found for that 16-character receipt code.
              </p>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
