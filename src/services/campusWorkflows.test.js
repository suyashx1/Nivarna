import { describe, it, expect } from 'vitest';
import {
  findDuplicateOpenTicket,
  proposeAiTriage,
  checkReplacementAlert,
  determineExecutionFork,
  advanceApprovalStage,
} from './campusOpsEngine';
import { USER_ROLES } from '../data/campusOpsData';
import { generateReceiptCode16, resolveCoiRouting } from './grievanceEngine';

const SAMPLE_TICKETS = [
  {
    id: 'OPS-100',
    block: 'Block B',
    floor: 'Floor 2',
    room: 'Washroom (North Wing)',
    path: 'Path B',
    stage: 'Approval Chain',
    approvalId: null,
    approvals: [
      { stage: 'Department Head', roleKey: 'dept_head', status: 'Pending', actor: 'Awaiting', timestamp: '', remarks: '' },
      { stage: 'Budget / Accounts', roleKey: 'budget_investigation', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
      { stage: 'Investigation / Verification', roleKey: 'budget_investigation', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
      { stage: 'Principal', roleKey: 'principal_dg', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
      { stage: 'Director General (DG)', roleKey: 'principal_dg', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
    ],
  },
];

describe('campusOpsEngine (Track 1)', () => {
  it('detects existing open ticket in exact Block -> Floor -> Room for +1 duplicate prevention', () => {
    const dup = findDuplicateOpenTicket(
      SAMPLE_TICKETS,
      'block b ',
      ' floor 2',
      'WASHROOM (north wing)'
    );
    expect(dup).toBeDefined();
    expect(dup.id).toBe('OPS-100');
    expect(findDuplicateOpenTicket(SAMPLE_TICKETS, '', 'Floor 2', 'Room 1')).toBeUndefined();
  });

  it('proposes multi-department Path B triage when false ceiling fan is reported', () => {
    const triage = proposeAiTriage(
      'Ceiling fan inside false ceiling is sparking and dropping plaster',
      'Ceiling Fan'
    );
    expect(triage.urgency).toBe('Immediate');
    expect(triage.primaryDept).toBe('Electrical');
    expect(triage.supportingDepts).toContain('Civil');
    expect(triage.requiresTwoRegisterPathB).toBe(true);
  });

  it('flags assets with 4+ past repairs for replacement evaluation', () => {
    expect(checkReplacementAlert(3)).toBe(false);
    expect(checkReplacementAlert(4)).toBe(true);
  });

  it('routes single-dept in-stock fixes to Path A and multi-dept/out-of-stock to Path B', () => {
    expect(
      determineExecutionFork({
        multiDept: false,
        outOfStock: false,
        assetReplacement: false,
        externalLabourOrDemolition: false,
      })
    ).toBe('Path A');

    expect(determineExecutionFork({ multiDept: true })).toBe('Path B');
  });

  it('advances 5-stage approval chain sequentially and issues Approval ID on DG sign-off', () => {
    let ticket = SAMPLE_TICKETS[0];
    for (let i = 0; i < 5; i += 1) {
      ticket = advanceApprovalStage(ticket, { decision: 'Approved', actor: 'Reviewer' });
    }
    expect(ticket.approvalId).toMatch(/^#\d+$/);
    expect(ticket.stage).toBe('Execution & Live Verification');
  });
});

describe('grievanceEngine (Track 2)', () => {
  it('generates a 16-character grouped receipt code for anonymous reporting', () => {
    const code = generateReceiptCode16();
    expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });

  it('excludes named personnel via Conflict-of-Interest routing', () => {
    const routing = resolveCoiRouting('Kavita Rao');
    expect(routing.coiVerified).toBe(true);
    expect(routing.excludedAuthorities).toContain('Kavita Rao');
    expect(routing.assignedAuthority.toLowerCase()).not.toContain('kavita rao');
  });
});

describe('Role-tailored UI interfaces', () => {
  it('tailors navigation and ops tabs per role while isolating Track 1 and Track 2', () => {
    const tech = USER_ROLES.find((r) => r.id === 'technician');
    const officer = USER_ROLES.find((r) => r.id === 'grievance_officer');
    const stores = USER_ROLES.find((r) => r.id === 'stores_manager');

    expect(tech.allowedSections).not.toContain('grievances');
    expect(tech.allowedOpsTabs).toEqual(['execution', 'preventive', 'stores']);
    expect(officer.allowedSections).not.toContain('ops');
    expect(officer.defaultSection).toBe('grievances');
    expect(stores.allowedOpsTabs).toEqual(['stores', 'preventive']);
  });
});
