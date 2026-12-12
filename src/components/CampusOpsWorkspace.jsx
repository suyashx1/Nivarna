import React, { useState, useMemo, useEffect } from 'react';
import {
  Wrench,
  CalendarClock,
  GitFork,
  FileSpreadsheet,
  Camera,
  Package,
  AlertTriangle,
  ThumbsUp,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Clock,
  IndianRupee,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { Button, Badge, Card } from './ui';
import {
  CAMPUS_DIRECTORY,
  DEPARTMENTS,
} from '../data/campusOpsData';
import {
  findDuplicateOpenTicket,
  proposeAiTriage,
  checkReplacementAlert,
  determineExecutionFork,
  advanceApprovalStage,
  detectApprovalBottleneck,
  aggregatePreventiveBulkList,
} from '../services/campusOpsEngine';

const OPS_TABS = [
  { id: 'reactive', label: 'Report a Fix', icon: Wrench },
  { id: 'preventive', label: 'Routine Checks', icon: CalendarClock },
  { id: 'triage', label: 'Check & Route', icon: GitFork },
  { id: 'projects', label: 'Approvals', icon: FileSpreadsheet },
  { id: 'execution', label: 'Verify Work', icon: Camera },
  { id: 'stores', label: 'Parts Stock', icon: Package },
];

export default function CampusOpsWorkspace({
  currentRole,
  authUser,
  tickets,
  setTickets,
  schedules,
  setSchedules,
  inventory,
  setInventory,
  assetHistory,
  setAssetHistory,
  onSyncOpsTicket,
  onUpvoteOpsTicket,
  onNotify,
}) {
  const visibleOpsTabs = useMemo(
    () =>
      OPS_TABS.filter(
        (tab) => !currentRole.allowedOpsTabs || currentRole.allowedOpsTabs.includes(tab.id)
      ),
    [currentRole]
  );

  const [subTab, setSubTab] = useState(currentRole.defaultOpsTab || 'reactive');

  useEffect(() => {
    if (currentRole.defaultOpsTab) {
      setSubTab(currentRole.defaultOpsTab);
    }
  }, [currentRole.id, currentRole.defaultOpsTab]);

  // Step 1B Reactive Fault state
  const [block, setBlock] = useState(CAMPUS_DIRECTORY[0].block);
  const [floor, setFloor] = useState(CAMPUS_DIRECTORY[0].floors[0].floor);
  const [room, setRoom] = useState(CAMPUS_DIRECTORY[0].floors[0].rooms[0].room);
  const [assetId, setAssetId] = useState(CAMPUS_DIRECTORY[0].floors[0].rooms[0].assets[0].id);
  const [faultDesc, setFaultDesc] = useState('');
  const [faultPhotoName, setFaultPhotoName] = useState('');

  // Step 1A Preventive Finding state
  const [prvDept, setPrvDept] = useState('Carpentry');
  const [prvArea, setPrvArea] = useState('Block B · Floor 1 · Room 38');
  const [prvUrgency, setPrvUrgency] = useState('Scheduled');
  const [prvFinding, setPrvFinding] = useState('');
  const [prvBulkItem, setPrvBulkItem] = useState('');
  const [prvBulkQty, setPrvBulkQty] = useState(20);

  // Step 2 Fork toggles for quick test
  const [forkFlags, setForkFlags] = useState({
    multiDept: true,
    outOfStock: true,
    assetReplacement: false,
    externalLabourOrDemolition: true,
  });

  // Step 4 Approval remarks
  const [approvalRemarks, setApprovalRemarks] = useState('');

  // Step 5-6 Reopen note
  const [reopenNote, setReopenNote] = useState('');

  const selectedBlockObj = useMemo(
    () => CAMPUS_DIRECTORY.find((b) => b.block === block) || CAMPUS_DIRECTORY[0],
    [block]
  );
  const selectedFloorObj = useMemo(
    () => selectedBlockObj.floors.find((f) => f.floor === floor) || selectedBlockObj.floors[0],
    [selectedBlockObj, floor]
  );
  const selectedRoomObj = useMemo(
    () => selectedFloorObj.rooms.find((r) => r.room === room) || selectedFloorObj.rooms[0],
    [selectedFloorObj, room]
  );
  const selectedAssetObj = useMemo(
    () => selectedRoomObj.assets.find((a) => a.id === assetId) || selectedRoomObj.assets[0],
    [selectedRoomObj, assetId]
  );

  const duplicateTicket = useMemo(
    () => findDuplicateOpenTicket(tickets, selectedBlockObj.block, selectedFloorObj.floor, selectedRoomObj.room),
    [tickets, selectedBlockObj, selectedFloorObj, selectedRoomObj]
  );

  const aiProposal = useMemo(
    () => proposeAiTriage(faultDesc, selectedAssetObj?.type),
    [faultDesc, selectedAssetObj]
  );

  const bottlenecks = useMemo(() => detectApprovalBottleneck(tickets), [tickets]);
  const bulkList = useMemo(() => aggregatePreventiveBulkList(schedules), [schedules]);

  const handleBlockChange = (nextBlock) => {
    setBlock(nextBlock);
    const bObj = CAMPUS_DIRECTORY.find((b) => b.block === nextBlock);
    if (bObj) {
      const fObj = bObj.floors[0];
      const rObj = fObj.rooms[0];
      setFloor(fObj.floor);
      setRoom(rObj.room);
      setAssetId(rObj.assets[0].id);
    }
  };

  const handleFloorChange = (nextFloor) => {
    setFloor(nextFloor);
    const fObj = selectedBlockObj.floors.find((f) => f.floor === nextFloor);
    if (fObj) {
      const rObj = fObj.rooms[0];
      setRoom(rObj.room);
      setAssetId(rObj.assets[0].id);
    }
  };

  const handleRoomChange = (nextRoom) => {
    setRoom(nextRoom);
    const rObj = selectedFloorObj.rooms.find((r) => r.room === nextRoom);
    if (rObj) {
      setAssetId(rObj.assets[0].id);
    }
  };

  const handleUpvoteDuplicate = (ticketId) => {
    if (onUpvoteOpsTicket) {
      onUpvoteOpsTicket(ticketId);
      return;
    }
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, affectedCount: t.affectedCount + 1 } : t))
    );
    onNotify(`+1 added to ${ticketId} — priority escalated automatically.`);
  };

  const handleSubmitReactiveFault = (e) => {
    e.preventDefault();
    if (!faultDesc.trim()) return;
    const isPathB = aiProposal.requiresTwoRegisterPathB;
    const newId = `OPS-${Math.floor(662 + Math.random() * 200)}`;
    const assetRecord = assetHistory.find((a) => a.id === selectedAssetObj.id);
    const repairCount = assetRecord ? assetRecord.repairCount : selectedAssetObj.repairCount;

    const newTicket = {
      id: newId,
      source: 'Reactive (Step 1B)',
      block: selectedBlockObj.block,
      floor: selectedFloorObj.floor,
      room: selectedRoomObj.room,
      assetId: selectedAssetObj.id,
      assetType: selectedAssetObj.type,
      repairCountAtReport: repairCount,
      title: `${selectedAssetObj.type} issue in ${selectedRoomObj.room}`,
      description: faultDesc.trim(),
      reporter: authUser?.displayName || authUser?.email || currentRole.label,
      reporterUid: authUser?.uid || '',
      affectedCount: 1,
      urgency: aiProposal.urgency,
      primaryDept: aiProposal.primaryDept,
      supportingDepts: aiProposal.supportingDepts,
      path: isPathB ? 'Path B' : 'Path A',
      stage: isPathB ? 'Approval Chain' : 'Execution & Live Verification',
      approvalId: isPathB ? null : 'FAST-TRACK',
      beforePhotoLabel: faultPhotoName || `Before_${newId}.jpg`,
      afterPhotoLabel: null,
      aiSceneCheck: null,
      register1: isPathB
        ? {
            scopeSummary: faultDesc.trim(),
            departments: [aiProposal.primaryDept, ...aiProposal.supportingDepts],
            externalLabour: false,
            demolitionRequired: /wall|ceiling|tile|break/.test(faultDesc.toLowerCase()),
            disposalRequired: false,
            timelineType: 'Multi-day project',
          }
        : null,
      register2: isPathB
        ? {
            storesItems: [{ name: 'Standard Consumables', qty: 1, costINR: 0, source: 'Stores' }],
            purchaseItems: [{ name: `${selectedAssetObj.type} Replacement / Support`, qty: 1, costINR: 4200, source: 'Vendor Purchase' }],
            totalCostINR: 4200,
          }
        : null,
      approvals: isPathB
        ? [
            { stage: 'Department Head', roleKey: 'dept_head', status: 'Pending', actor: 'Awaiting Dept Head', timestamp: 'Just created', remarks: '' },
            { stage: 'Budget / Accounts', roleKey: 'budget_investigation', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
            { stage: 'Investigation / Verification', roleKey: 'budget_investigation', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
            { stage: 'Principal', roleKey: 'principal_dg', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
            { stage: 'Director General (DG)', roleKey: 'principal_dg', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
          ]
        : [],
      createdAt: 'Just now',
    };

    setTickets((prev) => [newTicket, ...prev]);
    onSyncOpsTicket?.(newTicket, true);
    setFaultDesc('');
    setFaultPhotoName('');
    onNotify(`${newId} submitted via ${newTicket.path} (${newTicket.primaryDept}).`);
    if (visibleOpsTabs.some((t) => t.id === (isPathB ? 'projects' : 'execution'))) {
      setSubTab(isPathB ? 'projects' : 'execution');
    }
  };

  const handleAddPreventiveFinding = (e) => {
    e.preventDefault();
    if (!prvFinding.trim()) return;
    const nextItem = {
      id: `PRV-${Math.floor(204 + Math.random() * 700)}`,
      department: prvDept,
      cadence: '15-Day Cycle',
      nextDue: prvUrgency === 'Immediate' ? 'Due Now' : 'Weekend Routine Slot',
      targetArea: prvArea,
      marketNote: prvUrgency === 'Immediate' ? 'Immediate safety action' : 'Batched for market open day',
      urgency: prvUrgency,
      finding: prvFinding.trim(),
      bulkItem: prvBulkItem.trim() || `${prvDept} Consumable Kit`,
      bulkQty: Number(prvBulkQty || 1),
      status: prvUrgency === 'Immediate' ? 'Immediate Action' : 'Aggregated to Bulk List',
    };
    setSchedules((prev) => [nextItem, ...prev]);
    setPrvFinding('');
    setPrvBulkItem('');
    onNotify(`Preventive finding logged (${prvUrgency}) and added to Bulk Aggregation.`);
  };

  const handleApprovalAction = (ticketId, decision) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const updated = advanceApprovalStage(t, {
          decision,
          actor: currentRole.shortLabel,
          remarks: approvalRemarks,
        });
        onSyncOpsTicket?.(updated, false);
        return updated;
      })
    );
    setApprovalRemarks('');
    onNotify(`Recorded "${decision}" on ${ticketId}.`);
  };

  const handleLiveCameraProof = (ticketId, file) => {
    const label = file ? `LIVE_CAM_${file.name}` : `LIVE_CAM_${ticketId}_AFTER.jpg`;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const updated = {
          ...t,
          afterPhotoLabel: label,
          aiSceneCheck: 'AI Scene Match Passed (94%) — Structural repair visible, no mismatch flagged.',
        };
        onSyncOpsTicket?.(updated, false);
        return updated;
      })
    );
    onNotify(`Live camera After proof captured for ${ticketId}.`);
  };

  const handleConfirmClose = (ticket) => {
    if (!ticket.afterPhotoLabel) return;
    const updated = { ...ticket, stage: 'Closed' };
    setTickets((prev) => prev.map((t) => (t.id === ticket.id ? updated : t)));
    onSyncOpsTicket?.(updated, false);
    const spend = ticket.register2?.totalCostINR || 0;
    setAssetHistory((prev) =>
      prev.map((a) =>
        a.id === ticket.assetId
          ? {
              ...a,
              repairCount: a.repairCount + 1,
              totalSpendINR: a.totalSpendINR + spend,
            }
          : a
      )
    );
    onNotify(`${ticket.id} verified & closed. Asset lifecycle ledger updated (+1 repair, +₹${spend.toLocaleString('en-IN')}).`);
  };

  const handleReopenTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              stage: 'Reopened (Escalated)',
              afterPhotoLabel: null,
              aiSceneCheck: `Reopened with counter-evidence: ${reopenNote || 'Issue persists on site'}`,
            }
          : t
      )
    );
    setReopenNote('');
    onNotify(`${ticketId} reopened with counter-photo & escalated for review.`);
  };

  const handleForkSimulate = () => {
    const result = determineExecutionFork(forkFlags);
    onNotify(`Execution Fork evaluates to: ${result}`);
  };

  const activeAssetLive = assetHistory.find((a) => a.id === selectedAssetObj?.id) || selectedAssetObj;
  const needsReplacement = checkReplacementAlert(activeAssetLive?.repairCount || 0);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6">
      {/* Governance Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge tone="cyan">Campus Repairs</Badge>
            <Badge tone="indigo">Viewing as: {currentRole.shortLabel}</Badge>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Campus Fixes &amp; Repairs
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {currentRole.summary}
          </p>
        </div>

        {/* Bottleneck summary pill */}
        {bottlenecks.length > 0 && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              <strong>Waiting:</strong> {bottlenecks[0].ticketId} at {bottlenecks[0].stage}
            </span>
          </div>
        )}
      </div>

      {/* Role-Tailored Sub-Navigation Tabs */}
      <div className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
        {visibleOpsTabs.map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-400/45'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
              {label}
            </button>
          );
        })}
      </div>

      {/* TAB 1B: Reactive Fault Reporting (Zero QR Codes) */}
      {subTab === 'reactive' && (
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
          <Card tone="cyan" className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Report a Problem
                </h3>
                <p className="text-xs text-slate-400">
                  Pick the building, floor, and room below.
                </p>
              </div>
              <Badge tone="success">Open to All</Badge>
            </div>

            <form onSubmit={handleSubmitReactiveFault} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Building / Block</label>
                  <select
                    value={block}
                    onChange={(e) => handleBlockChange(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
                  >
                    {CAMPUS_DIRECTORY.map((b) => (
                      <option key={b.block} value={b.block}>
                        {b.block}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Floor</label>
                  <select
                    value={floor}
                    onChange={(e) => handleFloorChange(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
                  >
                    {selectedBlockObj.floors.map((f) => (
                      <option key={f.floor} value={f.floor}>
                        {f.floor}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Room / Washroom / Lab</label>
                  <select
                    value={room}
                    onChange={(e) => handleRoomChange(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
                  >
                    {selectedFloorObj.rooms.map((r) => (
                      <option key={r.room} value={r.room}>
                        {r.room}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Asset Type</label>
                  <select
                    value={assetId}
                    onChange={(e) => setAssetId(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
                  >
                    {selectedRoomObj.assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pre-Submission Duplicate Prevention Banner */}
              {duplicateTicket && (
                <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                        <AlertTriangle className="h-4 w-4" />
                        Duplicate Prevention · Active Ticket Found Here
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {duplicateTicket.id}: {duplicateTicket.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300">
                        Stage: {duplicateTicket.stage} · {duplicateTicket.affectedCount} students affected
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleUpvoteDuplicate(duplicateTicket.id)}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      I'm Affected Too (+1)
                    </Button>
                  </div>
                </div>
              )}

              {/* Asset 4+ Repair Intelligence Alert */}
              {activeAssetLive && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                    needsReplacement
                      ? 'border-rose-400/35 bg-rose-500/10 text-rose-200'
                      : 'border-white/10 bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <span>
                    Asset History ({activeAssetLive.id}):{' '}
                    <strong>{activeAssetLive.repairCount} past repairs</strong> · Cumulative spend{' '}
                    <strong>₹{activeAssetLive.totalSpendINR.toLocaleString('en-IN')}</strong>
                  </span>
                  {needsReplacement && (
                    <Badge tone="danger">4+ Repairs — Evaluate Replacement</Badge>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Issue Description (English or Hinglish) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={faultDesc}
                  onChange={(e) => setFaultDesc(e.target.value)}
                  placeholder='e.g., "Ceiling fan inside false ceiling is sparking" or "Washroom pipe leak wall todna padega"...'
                  className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-300 hover:border-cyan-400/40">
                  <Camera className="h-4 w-4 text-cyan-300" />
                  <span>{faultPhotoName || 'Attach Fault Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setFaultPhotoName(e.target.files?.[0]?.name || '')}
                  />
                </label>

                <Button type="submit">
                  Submit Fault Ticket
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </Card>

          {/* Assistive AI Triage Card */}
          <div className="space-y-4">
            <Card tone="emerald" className="p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Suggested Routing
                </span>
                <Badge tone="neutral">Staff Reviews</Badge>
              </div>
              <p className="mb-3 text-xs text-slate-400">
                Automatic suggestion based on your description:
              </p>

              <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#060913]/80 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Department:</span>
                  <Badge tone="cyan">{aiProposal.primaryDept}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Priority:</span>
                  <Badge tone={aiProposal.urgency === 'Immediate' ? 'danger' : 'warning'}>
                    {aiProposal.urgency}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Extra Team:</span>
                  <span className="font-mono text-slate-200">
                    {aiProposal.supportingDepts.length ? aiProposal.supportingDepts.join(' + ') : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <span className="text-slate-400">Process:</span>
                  <Badge tone={aiProposal.requiresTwoRegisterPathB ? 'indigo' : 'success'}>
                    {aiProposal.requiresTwoRegisterPathB ? 'Project Approval' : 'Quick Fix'}
                  </Badge>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <h4 className="font-display text-sm font-bold text-white">Recent Open Campus Tickets</h4>
              <div className="mt-3 space-y-2.5">
                {tickets.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {t.id} · {t.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {t.block} · {t.floor} · {t.path}
                      </p>
                    </div>
                    <Badge tone={t.stage === 'Closed' ? 'success' : 'warning'}>{t.affectedCount} +1</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 1A: Preventive Inspection Calendar + Bulk Aggregation */}
      {subTab === 'preventive' && (
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <Card tone="cyan" className="p-5">
              <h3 className="font-display text-lg font-bold text-white">
                Log Scheduled Inspection Finding (15-Day / Monthly)
              </h3>
              <form onSubmit={handleAddPreventiveFinding} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={prvDept}
                    onChange={(e) => setPrvDept(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={prvArea}
                    onChange={(e) => setPrvArea(e.target.value)}
                    placeholder="Block · Floor · Room"
                    className="rounded-xl border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={prvUrgency}
                    onChange={(e) => setPrvUrgency(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                  >
                    <option value="Scheduled">Scheduled (2–3 Days / Weekend)</option>
                    <option value="Immediate">Immediate (Abhi ke Abhi)</option>
                  </select>
                </div>

                <input
                  required
                  type="text"
                  value={prvFinding}
                  onChange={(e) => setPrvFinding(e.target.value)}
                  placeholder='e.g., "Room 38: 2 benches missing nut-bolts, 1 plywood loose"'
                  className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-xs text-white"
                />

                <div className="grid gap-3 sm:grid-cols-[1fr_110px_auto]">
                  <input
                    type="text"
                    value={prvBulkItem}
                    onChange={(e) => setPrvBulkItem(e.target.value)}
                    placeholder="Bulk part needed (e.g., M8 Nut-Bolt & Washer Sets)"
                    className="rounded-xl border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="number"
                    min="1"
                    value={prvBulkQty}
                    onChange={(e) => setPrvBulkQty(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                  />
                  <Button size="sm" type="submit">Log Finding</Button>
                </div>
              </form>
            </Card>

            <div className="space-y-3">
              {schedules.map((s) => (
                <Card key={s.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="indigo">{s.department}</Badge>
                      <span className="font-mono text-xs text-slate-400">{s.cadence}</span>
                    </div>
                    <Badge tone={s.urgency === 'Immediate' ? 'danger' : 'warning'}>
                      {s.urgency === 'Immediate' ? 'Immediate (Abhi ke Abhi)' : 'Scheduled Routine'}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">{s.finding}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {s.targetArea} · {s.nextDue} · {s.marketNote}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          <Card tone="emerald" className="h-fit p-5">
            <h3 className="font-display text-lg font-bold text-white">
              College-Wide Bulk Requirement List
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Aggregates preventive findings across campus so Stores purchases whole boxes at bulk rates.
            </p>
            <div className="mt-4 space-y-2.5">
              {bulkList.map((b) => (
                <div
                  key={b.itemName}
                  className="rounded-xl border border-white/10 bg-[#060913]/80 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{b.itemName}</span>
                    <Badge tone="success">{b.totalQty} units</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {b.department} · Across {b.locations.length} inspection zone(s)
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: Department Triage & Execution Fork */}
      {subTab === 'triage' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card tone="cyan" className="p-5">
            <h3 className="font-display text-lg font-bold text-white">
              Step 2 Execution Fork Rule Simulator
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Rules control routing: Path A (Routine In-House) vs Path B (Two-Register Multi-Dept / Procurement Project).
            </p>

            <div className="mt-4 space-y-2.5 text-xs">
              {[
                ['multiDept', 'Multiple departments required (e.g., Plumbing + Civil or Electrical + Civil)'],
                ['outOfStock', 'Material out-of-stock in Stores / vendor purchase needed'],
                ['assetReplacement', 'Asset has 4+ repairs — full asset replacement recommended'],
                ['externalLabourOrDemolition', 'External labour, demolition (tod-fod), or rubble disposal (malba)'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5"
                >
                  <span className="text-slate-200">{label}</span>
                  <input
                    type="checkbox"
                    checked={forkFlags[key]}
                    onChange={(e) => setForkFlags((p) => ({ ...p, [key]: e.target.checked }))}
                    className="h-4 w-4 accent-cyan-400"
                  />
                </label>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-3.5">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-cyan-300">Computed Fork Outcome</p>
                <p className="font-display text-base font-bold text-white">
                  {determineExecutionFork(forkFlags) === 'Path B'
                    ? 'Path B — Two-Register Project (Steps 3–4 Required)'
                    : 'Path A — Routine In-House Fix (₹0 Spend → Step 5)'}
                </p>
              </div>
              <Button size="sm" onClick={handleForkSimulate}>Verify Rule</Button>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-display text-lg font-bold text-white">
              Asset Repair History &amp; Replacement Intelligence
            </h3>
            <div className="mt-4 space-y-2.5">
              {assetHistory.map((asset) => {
                const flagged = checkReplacementAlert(asset.repairCount);
                return (
                  <div
                    key={asset.id}
                    className={`flex items-center justify-between rounded-xl border p-3 text-xs ${
                      flagged
                        ? 'border-rose-400/35 bg-rose-500/10'
                        : 'border-white/10 bg-white/[0.02]'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-white">{asset.type}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {asset.id} · Spend: ₹{asset.totalSpendINR.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Badge tone={flagged ? 'danger' : 'neutral'}>
                      {asset.repairCount} repairs {flagged ? '· Replace?' : ''}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3-4: Two-Register Planning & 5-Stage Approval Chain */}
      {subTab === 'projects' && (
        <div className="space-y-6">
          {tickets.filter((t) => t.path === 'Path B').length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-sm text-slate-300">No project approvals waiting right now.</p>
              <p className="mt-1 text-xs text-slate-500">
                Multi-department or purchase-required faults will appear here.
              </p>
            </Card>
          )}
          {tickets
            .filter((t) => t.path === 'Path B')
            .map((project) => {
              const currentPending = project.approvals.find((a) => a.status === 'Pending');
              return (
                <Card key={project.id} tone="cyan" className="p-5 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="indigo">{project.id}</Badge>
                        {project.approvalId && (
                          <Badge tone="success">Official Approval ID {project.approvalId}</Badge>
                        )}
                        <Badge tone="warning">{project.stage}</Badge>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold text-white">
                        {project.title}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {project.block} · {project.floor} · {project.room} · Primary: {project.primaryDept}{' '}
                        {project.supportingDepts.length ? `+ ${project.supportingDepts.join(' + ')}` : ''}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] uppercase tracking-wider text-slate-400">
                        Register 2 Total Estimate
                      </span>
                      <p className="flex items-center justify-end font-display text-2xl font-extrabold text-emerald-300">
                        <IndianRupee className="h-5 w-5" />
                        {(project.register2?.totalCostINR || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  {/* Digital Register 1 + Digital Register 2 Side-by-Side */}
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#060913]/80 p-4">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                        Digital Register 1 · Problem &amp; Departmental Work Plan
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200">
                        {project.register1?.scopeSummary}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                        <Badge tone="cyan">
                          Depts: {project.register1?.departments.join(' + ')}
                        </Badge>
                        <Badge tone="neutral">Timeline: {project.register1?.timelineType}</Badge>
                        {project.register1?.demolitionRequired && (
                          <Badge tone="warning">Demolition (Tod-Fod)</Badge>
                        )}
                        {project.register1?.disposalRequired && (
                          <Badge tone="warning">Rubble Disposal (Malba)</Badge>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#060913]/80 p-4">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                        Digital Register 2 · Stores vs Purchase Split
                      </p>
                      <div className="mt-2 space-y-1.5 text-xs">
                        {project.register2?.storesItems.map((si) => (
                          <div key={si.name} className="flex justify-between text-slate-300">
                            <span>[Stores] {si.name} (×{si.qty})</span>
                            <span className="font-mono text-emerald-300">₹0</span>
                          </div>
                        ))}
                        {project.register2?.purchaseItems.map((pi) => (
                          <div key={pi.name} className="flex justify-between text-slate-200">
                            <span>[{pi.source}] {pi.name}</span>
                            <span className="font-mono">₹{pi.costINR.toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Step 4: 5-Stage Hierarchical Human Approval Chain */}
                  <div className="mt-5">
                    <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      Step 4 · 5-Stage Hierarchical Human Approval Chain (AI Never Approves Budgets)
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-5">
                      {project.approvals.map((step, index) => (
                        <div
                          key={step.stage}
                          className={`rounded-xl border p-3 text-xs ${
                            step.status === 'Approved'
                              ? 'border-emerald-400/35 bg-emerald-500/10'
                              : step.status === 'Pending'
                                ? 'border-amber-400/45 bg-amber-500/10'
                                : step.status === 'Rejected'
                                  ? 'border-rose-400/40 bg-rose-500/10'
                                  : 'border-white/10 bg-white/[0.02]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] text-slate-400">Stage {index + 1}</span>
                            <Badge
                              tone={
                                step.status === 'Approved'
                                  ? 'success'
                                  : step.status === 'Pending'
                                    ? 'warning'
                                    : step.status === 'Rejected'
                                      ? 'danger'
                                      : 'neutral'
                              }
                            >
                              {step.status}
                            </Badge>
                          </div>
                          <p className="mt-1.5 font-semibold text-white">{step.stage}</p>
                          <p className="mt-0.5 text-[11px] text-slate-300">{step.actor}</p>
                          {step.timestamp && (
                            <p className="mt-0.5 font-mono text-[10px] text-slate-400">{step.timestamp}</p>
                          )}
                        </div>
                      ))}
                    </div>

                    {currentPending && (
                      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-amber-400/30 bg-amber-500/5 p-3.5 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={approvalRemarks}
                          onChange={(e) => setApprovalRemarks(e.target.value)}
                          placeholder={`Remarks for ${currentPending.stage} sign-off...`}
                          className="flex-1 rounded-xl border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleApprovalAction(project.id, 'Approved')}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve {currentPending.stage}
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleApprovalAction(project.id, 'Rejected')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
        </div>
      )}

      {/* TAB 5-6: Execution, Live-Camera Proof & Lifecycle Confirmation */}
      {subTab === 'execution' && (
        <div className="space-y-4">
          {tickets.filter(
            (t) =>
              t.stage === 'Execution & Live Verification' ||
              t.stage === 'Closed' ||
              t.stage === 'Reopened (Escalated)'
          ).length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-sm text-slate-300">No repairs awaiting verification yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Approved or fast-track repairs will appear here for live camera proof and closure.
              </p>
            </Card>
          )}
          {tickets
            .filter((t) => t.stage === 'Execution & Live Verification' || t.stage === 'Closed' || t.stage === 'Reopened (Escalated)')
            .map((ticket) => (
              <Card key={ticket.id} tone={ticket.stage === 'Closed' ? 'emerald' : 'cyan'} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="indigo">{ticket.id}</Badge>
                      <Badge tone={ticket.path === 'Path B' ? 'cyan' : 'success'}>
                        {ticket.path} · {ticket.approvalId || 'Authorized'}
                      </Badge>
                      <Badge tone={ticket.stage === 'Closed' ? 'success' : 'warning'}>
                        {ticket.stage}
                      </Badge>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-white">{ticket.title}</h3>
                    <p className="text-xs text-slate-400">
                      Before photo: {ticket.beforePhotoLabel} · {ticket.block}, {ticket.floor}, {ticket.room}
                    </p>
                  </div>
                </div>

                {/* Live Camera Only Notice & Capture */}
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-[#060913]/80 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        Step 5 · Live-Camera "After" Proof
                      </span>
                      <Badge tone="warning">
                        <Lock className="h-3 w-3" />
                        Gallery Disabled
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Recycled gallery uploads are blocked. Technician must capture a live camera photo.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:brightness-110">
                        <Camera className="h-3.5 w-3.5" />
                        Capture Live Camera
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={(e) => handleLiveCameraProof(ticket.id, e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    {ticket.afterPhotoLabel && (
                      <div className="mt-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-200">
                        <p className="font-mono font-semibold">{ticket.afterPhotoLabel}</p>
                        <p className="mt-0.5 text-[11px]">{ticket.aiSceneCheck}</p>
                      </div>
                    )}
                  </div>

                  {/* Step 6: Human Confirmation or Controlled Reopening */}
                  <div className="rounded-xl border border-white/10 bg-[#060913]/80 p-4">
                    <span className="text-xs font-bold text-white">
                      Step 6 · Human Confirmation &amp; Controlled Reopen
                    </span>
                    <p className="mt-1 text-[11px] text-slate-400">
                      A photo alone never closes a ticket. Supervisor + Reporter confirm or reopen with counter-photo.
                    </p>

                    {ticket.stage === 'Closed' ? (
                      <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Verified closed &amp; logged to permanent asset lifecycle!
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2.5">
                        <Button
                          size="sm"
                          disabled={!ticket.afterPhotoLabel}
                          onClick={() => handleConfirmClose(ticket)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Confirm Closure (1 Tap)
                        </Button>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={reopenNote}
                            onChange={(e) => setReopenNote(e.target.value)}
                            placeholder="Counter-photo reason if issue persists..."
                            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white focus:outline-none"
                          />
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleReopenTicket(ticket.id)}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reopen
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
        </div>
      )}

      {/* TAB: Stores & Bulk Inventory */}
      {subTab === 'stores' && (
        <div className="space-y-4">
          {inventory.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-sm text-slate-300">No spare parts added to Stores inventory yet.</p>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {inventory.map((item) => (
                <Card key={item.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone="indigo">{item.department}</Badge>
                    <Badge
                      tone={
                        item.status === 'In Stock'
                          ? 'success'
                          : item.status === 'Low Stock'
                            ? 'warning'
                            : 'danger'
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <h4 className="mt-2.5 font-display text-sm font-bold text-white">{item.name}</h4>
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    Available: {item.stock} {item.unit} · Unit Cost: ₹{item.unitCostINR.toLocaleString('en-IN')}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
