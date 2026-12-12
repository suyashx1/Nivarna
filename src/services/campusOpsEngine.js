/**
 * JanaSetu / Nivarna Track 1 — Campus Operations Engine
 *
 * Implements:
 *  - Pre-submission duplicate detection ("I'm Affected Too (+1)")
 *  - Assistive AI triage (English & Hinglish keywords -> Dept, Urgency, Multi-Dept flags)
 *  - Asset 4+ repair-vs-replacement intelligence
 *  - Path A vs Path B execution fork rules
 *  - 5-stage human approval progression & bottleneck detection
 *  - College-wide preventive bulk aggregation
 */

function normalizeLocationPart(val) {
  return String(val || '').trim().toLowerCase();
}

export function findDuplicateOpenTicket(tickets, block, floor, room) {
  const b = normalizeLocationPart(block);
  const f = normalizeLocationPart(floor);
  const r = normalizeLocationPart(room);
  if (!b || !f || !r) return undefined;

  return tickets.find(
    (t) =>
      t.stage !== 'Closed' &&
      normalizeLocationPart(t.block) === b &&
      normalizeLocationPart(t.floor) === f &&
      normalizeLocationPart(t.room) === r
  );
}

export function proposeAiTriage(description = '', assetType = '') {
  const text = `${description} ${assetType}`.toLowerCase();

  const isImmediate =
    /\b(spark|shock|fire|leak|flood|burst|broken|crack|unsafe|exposed|hazard|abhi|pani|gir|toot)/.test(
      text
    );

  let primaryDept = 'Civil';
  if (/\b(fan|light|led|wire|switch|ac|projector|power|mcb|bijli|spark)\b/.test(text)) {
    primaryDept = 'Electrical';
  } else if (/\b(toilet|tap|pipe|flush|water|leak|washroom|drain|pani|nal)\b/.test(text)) {
    primaryDept = 'Plumbing';
  } else if (/\b(bench|desk|chair|door|wood|plywood|hinge|table|lakdi)\b/.test(text)) {
    primaryDept = 'Carpentry';
  } else if (/\b(projector|wifi|network|pc|computer|mic|audio)\b/.test(text)) {
    primaryDept = 'IT & AV';
  }

  const supportingDepts = [];
  if (primaryDept === 'Electrical' && /\b(false ceiling|gypsum|wall|plaster|ceiling)\b/.test(text)) {
    supportingDepts.push('Civil');
  }
  if (primaryDept === 'Plumbing' && /\b(wall|tile|concealed|break|tod|malba|seep)\b/.test(text)) {
    supportingDepts.push('Civil');
  }

  return {
    urgency: isImmediate ? 'Immediate' : 'Scheduled',
    primaryDept,
    supportingDepts,
    requiresTwoRegisterPathB: supportingDepts.length > 0 || /\b(replace|demolition|tod-fod|malba)\b/.test(text),
  };
}

export function checkReplacementAlert(repairCount) {
  return Number(repairCount) >= 4;
}

export function determineExecutionFork({
  multiDept = false,
  outOfStock = false,
  assetReplacement = false,
  externalLabourOrDemolition = false,
}) {
  const isPathB = multiDept || outOfStock || assetReplacement || externalLabourOrDemolition;
  return isPathB ? 'Path B' : 'Path A';
}

export function advanceApprovalStage(ticket, { decision, actor, remarks }) {
  const idx = ticket.approvals.findIndex((s) => s.status === 'Pending');
  if (idx === -1) return ticket;

  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const updatedApprovals = ticket.approvals.map((step, i) => {
    if (i === idx) {
      return {
        ...step,
        status: decision, // 'Approved' | 'Modification Requested' | 'Rejected'
        actor: actor || step.roleKey,
        timestamp: `Today, ${now}`,
        remarks: remarks || (decision === 'Approved' ? 'Verified and approved.' : 'Needs revision.'),
      };
    }
    if (decision === 'Approved' && i === idx + 1 && step.status === 'Waiting') {
      return {
        ...step,
        status: 'Pending',
        actor: 'Awaiting Review',
        timestamp: 'Just queued',
      };
    }
    return step;
  });

  const allApproved = updatedApprovals.every((s) => s.status === 'Approved');
  const nextApprovalId = allApproved
    ? ticket.approvalId || `#${Math.floor(662 + Math.random() * 200)}`
    : ticket.approvalId;

  return {
    ...ticket,
    approvals: updatedApprovals,
    approvalId: nextApprovalId,
    stage: allApproved
      ? 'Execution & Live Verification'
      : decision === 'Rejected'
        ? 'Rejected'
        : 'Approval Chain',
  };
}

export function detectApprovalBottleneck(tickets) {
  const bottlenecks = [];
  for (const t of tickets) {
    if (t.path !== 'Path B' || !t.approvals?.length) continue;
    const pending = t.approvals.find((a) => a.status === 'Pending');
    if (pending) {
      bottlenecks.push({
        ticketId: t.id,
        title: t.title,
        stage: pending.stage,
        waitLabel: pending.timestamp || 'Pending review',
      });
    }
  }
  return bottlenecks;
}

export function aggregatePreventiveBulkList(schedules) {
  const map = new Map();
  for (const item of schedules) {
    if (!item.bulkItem) continue;
    const existing = map.get(item.bulkItem) || {
      itemName: item.bulkItem,
      department: item.department,
      totalQty: 0,
      locations: [],
    };
    existing.totalQty += Number(item.bulkQty || 0);
    existing.locations.push(item.targetArea);
    map.set(item.bulkItem, existing);
  }
  return Array.from(map.values());
}
