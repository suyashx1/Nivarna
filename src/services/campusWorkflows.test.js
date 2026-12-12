import { describe, it, expect } from 'vitest';
import {
  findDuplicateOpenTicket,
  proposeAiTriage,
  checkReplacementAlert,
  determineExecutionFork,
  advanceApprovalStage,
} from './campusOpsEngine';
import { INITIAL_OPS_TICKETS, USER_ROLES } from '../data/campusOpsData';
import { generateReceiptCode16, resolveCoiRouting } from './grievanceEngine';

describe('campusOpsEngine (Track 1)', () => {
  it('detects existing open ticket in exact Block -> Floor -> Room for +1 duplicate prevention', () => {
    const dup = findDuplicateOpenTicket(
      INITIAL_OPS_TICKETS,
      'Block B',
      'Floor 2',
      'Washroom (North Wing)'
    );
    expect(dup).toBeDefined();
    expect(dup.id).toBe('OPS-660');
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
    let ticket = INITIAL_OPS_TICKETS.find((t) => t.id === 'OPS-661');
    for (let i = 0; i < 4; i += 1) {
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
