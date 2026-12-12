export const USER_ROLES = [
  {
    id: 'student_faculty',
    label: 'Student / Faculty',
    shortLabel: 'Student',
    trackAccess: ['lost_found', 'track1', 'track2'],
    allowedSections: ['ai', 'ops', 'grievances', 'matches', 'browse', 'zones'],
    defaultSection: 'ai',
    allowedOpsTabs: ['reactive', 'execution'],
    defaultOpsTab: 'reactive',
    summary: 'Ask AI, report fixes (+1), confirm repairs, browse Lost & Found, and file private complaints.',
  },
  {
    id: 'technician',
    label: 'Maintenance Staff',
    shortLabel: 'Technician',
    trackAccess: ['lost_found', 'track1'],
    allowedSections: ['ops', 'ai', 'browse', 'zones'],
    defaultSection: 'ops',
    allowedOpsTabs: ['execution', 'preventive', 'stores'],
    defaultOpsTab: 'execution',
    summary: 'View repair queue, upload live camera photos, log routine checks, and check parts.',
  },
  {
    id: 'dept_head',
    label: 'Department Head',
    shortLabel: 'Dept Head',
    trackAccess: ['lost_found', 'track1'],
    allowedSections: ['ops', 'ai', 'matches', 'browse'],
    defaultSection: 'ops',
    allowedOpsTabs: ['triage', 'projects', 'preventive', 'execution', 'reactive', 'stores'],
    defaultOpsTab: 'triage',
    summary: 'Inspect issues, route quick fix vs project plan, manage approvals, and verify work.',
  },
  {
    id: 'stores_manager',
    label: 'Stores Manager',
    shortLabel: 'Stores',
    trackAccess: ['lost_found', 'track1'],
    allowedSections: ['ops', 'ai'],
    defaultSection: 'ops',
    allowedOpsTabs: ['stores', 'preventive'],
    defaultOpsTab: 'stores',
    summary: 'Track spare parts stock and manage bulk campus supply orders.',
  },
  {
    id: 'budget_investigation',
    label: 'Accounts & Audit Team',
    shortLabel: 'Accounts',
    trackAccess: ['lost_found', 'track1'],
    allowedSections: ['ops', 'ai'],
    defaultSection: 'ops',
    allowedOpsTabs: ['projects', 'stores'],
    defaultOpsTab: 'projects',
    summary: 'Review project cost estimates and approve budget requests.',
  },
  {
    id: 'principal_dg',
    label: 'Principal & Director General',
    shortLabel: 'Principal / DG',
    trackAccess: ['lost_found', 'track1'],
    allowedSections: ['ops', 'ai', 'matches', 'browse', 'zones'],
    defaultSection: 'ops',
    allowedOpsTabs: ['projects', 'triage', 'reactive'],
    defaultOpsTab: 'projects',
    summary: 'Give final approval for major repair projects and issue approval numbers.',
  },
  {
    id: 'grievance_officer',
    label: 'Grievance Officer',
    shortLabel: 'Grievance Officer',
    trackAccess: ['lost_found', 'track2'],
    allowedSections: ['grievances', 'ai', 'browse'],
    defaultSection: 'grievances',
    allowedOpsTabs: [],
    defaultOpsTab: 'reactive',
    summary: 'Handle private student complaints inbox with full identity protection.',
  },
];

export const DEPARTMENTS = ['Electrical', 'Plumbing', 'Civil', 'Carpentry', 'IT & AV'];

export const CAMPUS_DIRECTORY = [
  {
    block: 'Block B',
    floors: [
      {
        floor: 'Floor 2',
        rooms: [
          {
            room: 'Washroom (North Wing)',
            assets: [
              { id: 'AST-B2-W1', type: 'Toilet Seat & Flush Valve', repairCount: 0, totalSpendINR: 0 },
              { id: 'AST-B2-W2', type: 'Washbasin Tap', repairCount: 0, totalSpendINR: 0 },
            ],
          },
          {
            room: 'Room 204 (CS Lecture Hall)',
            assets: [
              { id: 'AST-B2-204-F1', type: 'Ceiling Fan (False Ceiling)', repairCount: 0, totalSpendINR: 0 },
              { id: 'AST-B2-204-P1', type: 'Epson Projector', repairCount: 0, totalSpendINR: 0 },
            ],
          },
        ],
      },
      {
        floor: 'Floor 1',
        rooms: [
          {
            room: 'Room 38 (Seminar Hall)',
            assets: [
              { id: 'AST-B1-38-B1', type: 'Classroom Bench Row', repairCount: 0, totalSpendINR: 0 },
              { id: 'AST-B1-38-A1', type: 'Split AC Unit', repairCount: 0, totalSpendINR: 0 },
            ],
          },
        ],
      },
    ],
  },
  {
    block: 'Block A',
    floors: [
      {
        floor: 'Floor 1',
        rooms: [
          {
            room: 'Room 102 (Physics Lab)',
            assets: [
              { id: 'AST-A1-102-F1', type: 'Ceiling Fan #2', repairCount: 0, totalSpendINR: 0 },
              { id: 'AST-A1-102-L1', type: 'LED Tube Fixture', repairCount: 0, totalSpendINR: 0 },
            ],
          },
        ],
      },
    ],
  },
  {
    block: 'Main Library',
    floors: [
      {
        floor: 'Floor 2',
        rooms: [
          {
            room: 'Quiet Reading Zone',
            assets: [
              { id: 'AST-LIB-2-A1', type: 'HVAC Duct Vent', repairCount: 0, totalSpendINR: 0 },
              { id: 'AST-LIB-2-D1', type: 'Study Desk Power Strip', repairCount: 0, totalSpendINR: 0 },
            ],
          },
        ],
      },
    ],
  },
];

export const INITIAL_PREVENTIVE_SCHEDULE = [];

export const INITIAL_STORES_INVENTORY = [];

export const INITIAL_OPS_TICKETS = [];
