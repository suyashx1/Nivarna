export const USER_ROLES = [
  {
    id: 'student_faculty',
    label: 'Students & Faculty',
    shortLabel: 'Student / Faculty',
    trackAccess: ['lost_found', 'track1', 'track2'],
    summary: 'Report faults (Zero QR), "+1" duplicates, confirm repairs, use AI Finder, file Track 2 grievances.',
  },
  {
    id: 'technician',
    label: 'Maintenance Technicians / Staff',
    shortLabel: 'Technician',
    trackAccess: ['lost_found', 'track1'],
    summary: 'Execute preventive checklists, run Path A/B repairs, upload live-camera After proof.',
  },
  {
    id: 'dept_head',
    label: 'Department Heads (Civil / Elec / Plumbing)',
    shortLabel: 'Dept Head',
    trackAccess: ['lost_found', 'track1'],
    summary: 'Inspect faults, check 4+ repair history, fork Path A/B, author Register 1 & 2, sign off.',
  },
  {
    id: 'stores_manager',
    label: 'Stores & Inventory Manager',
    shortLabel: 'Stores Manager',
    trackAccess: ['lost_found', 'track1'],
    summary: 'Check stock, issue in-house materials (₹0), flag out-of-stock items, manage bulk purchase list.',
  },
  {
    id: 'budget_investigation',
    label: 'Budget / Accounts & Investigation',
    shortLabel: 'Budget & Audit',
    trackAccess: ['lost_found', 'track1'],
    summary: 'Verify Register 2 itemized estimates, quotations, and administrative investigation.',
  },
  {
    id: 'principal_dg',
    label: 'Principal & Director General (DG)',
    shortLabel: 'Principal / DG',
    trackAccess: ['lost_found', 'track1'],
    summary: 'Review Register 1 + 2 proposals, approve/modify/reject, issue official Approval ID (#660).',
  },
  {
    id: 'grievance_officer',
    label: 'Independent Grievance Officer (Track 2)',
    shortLabel: 'Grievance Officer',
    trackAccess: ['lost_found', 'track2'],
    summary: 'Restricted Track 2 access only: protected identities, COI routing, UGC/POSH clocks.',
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
              { id: 'AST-B2-W1', type: 'Toilet Seat & Flush Valve', repairCount: 2, totalSpendINR: 5400 },
              { id: 'AST-B2-W2', type: 'Washbasin Tap', repairCount: 1, totalSpendINR: 850 },
            ],
          },
          {
            room: 'Room 204 (CS Lecture Hall)',
            assets: [
              { id: 'AST-B2-204-F1', type: 'Ceiling Fan (False Ceiling)', repairCount: 4, totalSpendINR: 6200 },
              { id: 'AST-B2-204-P1', type: 'Epson Projector', repairCount: 1, totalSpendINR: 3500 },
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
              { id: 'AST-B1-38-B1', type: 'Classroom Bench Row', repairCount: 2, totalSpendINR: 2400 },
              { id: 'AST-B1-38-A1', type: 'Split AC Unit', repairCount: 3, totalSpendINR: 9800 },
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
              { id: 'AST-A1-102-F1', type: 'Ceiling Fan #2', repairCount: 5, totalSpendINR: 8400 },
              { id: 'AST-A1-102-L1', type: 'LED Tube Fixture', repairCount: 1, totalSpendINR: 450 },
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
              { id: 'AST-LIB-2-A1', type: 'HVAC Duct Vent', repairCount: 2, totalSpendINR: 7200 },
              { id: 'AST-LIB-2-D1', type: 'Study Desk Power Strip', repairCount: 4, totalSpendINR: 4900 },
            ],
          },
        ],
      },
    ],
  },
];

export const INITIAL_PREVENTIVE_SCHEDULE = [
  {
    id: 'PRV-201',
    department: 'Carpentry',
    cadence: 'Monthly (Every 30 Days)',
    nextDue: 'Tomorrow · 10:00 AM',
    targetArea: 'Block B · Floor 1 · Room 38',
    marketNote: 'Vendor hardware market closed Sundays — batch routine requests for Sat/Mon.',
    urgency: 'Scheduled',
    finding: 'Room 38: 2 benches missing M8 nut-bolts, 1 backrest plywood loose',
    bulkItem: 'M8 Nut-Bolt & Washer Sets',
    bulkQty: 40,
    status: 'Aggregated to Bulk List',
  },
  {
    id: 'PRV-202',
    department: 'Plumbing',
    cadence: '15-Day Cycle',
    nextDue: 'Today · 02:30 PM',
    targetArea: 'Block B · Floor 2 · Washrooms',
    marketNote: 'Routine afternoon inspection slot',
    urgency: 'Scheduled',
    finding: 'Check 6 angle valves and 4 push-flush cartridges across wing',
    bulkItem: 'Concealed Flush Cartridge Kits',
    bulkQty: 12,
    status: 'Scheduled',
  },
  {
    id: 'PRV-203',
    department: 'Electrical',
    cadence: '15-Day Cycle',
    nextDue: 'Due Now',
    targetArea: 'Block A · Floor 1 · Room 102',
    marketNote: 'Immediate safety priority',
    urgency: 'Immediate',
    finding: 'Exposed starter terminal near Lab DB panel + oscillating fan mount',
    bulkItem: '16A MCB & Capacitor Pack',
    bulkQty: 15,
    status: 'Immediate Action',
  },
];

export const INITIAL_STORES_INVENTORY = [
  { id: 'STR-01', name: 'Ceiling Fan Capacitor (2.5uF)', department: 'Electrical', stock: 28, unit: 'pcs', unitCostINR: 65, status: 'In Stock' },
  { id: 'STR-02', name: 'M8 Nut-Bolt & Washer Sets', department: 'Carpentry', stock: 34, unit: 'sets', unitCostINR: 25, status: 'Low Stock' },
  { id: 'STR-03', name: 'Ceramic Toilet Seat + Concealed Flush Kit', department: 'Plumbing', stock: 0, unit: 'sets', unitCostINR: 10000, status: 'Out of Stock' },
  { id: 'STR-04', name: 'White Cement & Wall Tiles Pack', department: 'Civil', stock: 0, unit: 'bags', unitCostINR: 5000, status: 'Out of Stock' },
  { id: 'STR-05', name: 'LED 20W Tube Fixture', department: 'Electrical', stock: 19, unit: 'pcs', unitCostINR: 320, status: 'In Stock' },
  { id: 'STR-06', name: 'Brass Washbasin Tap Cartridge', department: 'Plumbing', stock: 11, unit: 'pcs', unitCostINR: 210, status: 'In Stock' },
];

export const INITIAL_OPS_TICKETS = [
  {
    id: 'OPS-660',
    source: 'Reactive (Step 1B)',
    block: 'Block B',
    floor: 'Floor 2',
    room: 'Washroom (North Wing)',
    assetId: 'AST-B2-W1',
    assetType: 'Toilet Seat & Flush Valve',
    repairCountAtReport: 2,
    title: 'Cracked toilet seat & concealed pipe leak inside washroom wall',
    description: 'Water is seeping through tiled wall behind toilet seat #2. Requires breaking tile wall to fix concealed flush pipe.',
    reporter: 'Rohan Kulkarni (Student)',
    affectedCount: 6,
    urgency: 'Immediate',
    primaryDept: 'Plumbing',
    supportingDepts: ['Civil'],
    path: 'Path B',
    stage: 'Execution & Live Verification',
    approvalId: '#660',
    beforePhotoLabel: 'Live_Before_BlockB_F2_Washroom.jpg',
    afterPhotoLabel: null,
    aiSceneCheck: null,
    register1: {
      scopeSummary: 'Replace cracked toilet seat & concealed flush valve; break damp wall section, replaster & re-tile.',
      departments: ['Plumbing', 'Civil'],
      externalLabour: true,
      demolitionRequired: true,
      disposalRequired: true,
      timelineType: 'Multi-day project',
    },
    register2: {
      storesItems: [
        { name: 'Standard Brass Pipe Couplings', qty: 4, costINR: 0, source: 'Stores' },
      ],
      purchaseItems: [
        { name: 'Heavy-duty Toilet Seat & Concealed Flush Valve', qty: 1, costINR: 10000, source: 'Vendor Purchase' },
        { name: 'Waterproof Cement & Matching Wall Tiles', qty: 1, costINR: 5000, source: 'Vendor Purchase' },
        { name: 'External Masonry & Plumbing Labour', qty: 1, costINR: 3000, source: 'External Labour' },
        { name: 'Wall Demolition (Tod-Fod), Rubble Disposal (Malba) & Misc Fittings', qty: 1, costINR: 32000, source: 'Civil / Disposal' },
      ],
      totalCostINR: 50000,
    },
    approvals: [
      { stage: 'Department Head', roleKey: 'dept_head', status: 'Approved', actor: 'Er. V. Deshmukh (Plumbing)', timestamp: 'Today, 09:15 AM', remarks: 'Verified concealed leak; Civil + Plumbing joint scope.' },
      { stage: 'Budget / Accounts', roleKey: 'budget_investigation', status: 'Approved', actor: 'Accounts Desk', timestamp: 'Today, 10:05 AM', remarks: '₹50,000 estimate matches approved vendor rate card.' },
      { stage: 'Investigation / Verification', roleKey: 'budget_investigation', status: 'Approved', actor: 'Admin Verification Cell', timestamp: 'Today, 10:42 AM', remarks: 'On-site inspection confirmed wall dampness.' },
      { stage: 'Principal', roleKey: 'principal_dg', status: 'Approved', actor: 'Dr. M. Iyer (Principal)', timestamp: 'Today, 11:10 AM', remarks: 'Recommended for immediate sanction.' },
      { stage: 'Director General (DG)', roleKey: 'principal_dg', status: 'Approved', actor: 'DG Office', timestamp: 'Today, 11:30 AM', remarks: 'Sanctioned. Official Approval ID #660 issued.' },
    ],
    createdAt: 'Today, 08:50 AM',
  },
  {
    id: 'OPS-661',
    source: 'Reactive (Step 1B)',
    block: 'Block B',
    floor: 'Floor 2',
    room: 'Room 204 (CS Lecture Hall)',
    assetId: 'AST-B2-204-F1',
    assetType: 'Ceiling Fan (False Ceiling)',
    repairCountAtReport: 4,
    title: 'Ceiling fan wobbling & sparking inside false ceiling box',
    description: 'Fan above row 3 makes loud humming noise and drops gypsum dust from false ceiling.',
    reporter: 'Ananya Verma (CSE)',
    affectedCount: 14,
    urgency: 'Immediate',
    primaryDept: 'Electrical',
    supportingDepts: ['Civil'],
    path: 'Path B',
    stage: 'Approval Chain',
    approvalId: null,
    beforePhotoLabel: 'Before_Room204_FalseCeilingFan.jpg',
    afterPhotoLabel: null,
    aiSceneCheck: null,
    register1: {
      scopeSummary: 'Replace repeatedly failing fan unit (4+ prior repairs) & reinforce false-ceiling anchor bracket.',
      departments: ['Electrical', 'Civil'],
      externalLabour: false,
      demolitionRequired: true,
      disposalRequired: false,
      timelineType: 'One-time fix',
    },
    register2: {
      storesItems: [
        { name: '2.5uF Capacitor & Conduit Clips', qty: 2, costINR: 0, source: 'Stores' },
      ],
      purchaseItems: [
        { name: 'BLDC Replacement Ceiling Fan (Asset Replacement)', qty: 1, costINR: 3400, source: 'Vendor Purchase' },
        { name: 'Gypsum False-Ceiling Cutout & Anchor Bracket Repair', qty: 1, costINR: 1800, source: 'Civil Support' },
      ],
      totalCostINR: 5200,
    },
    approvals: [
      { stage: 'Department Head', roleKey: 'dept_head', status: 'Approved', actor: 'Er. S. Nair (Electrical)', timestamp: 'Today, 10:20 AM', remarks: '4+ repair alerts triggered — replacement approved over repair.' },
      { stage: 'Budget / Accounts', roleKey: 'budget_investigation', status: 'Pending', actor: 'Awaiting Accounts Review', timestamp: 'Bottleneck · 2h+ wait', remarks: '' },
      { stage: 'Investigation / Verification', roleKey: 'budget_investigation', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
      { stage: 'Principal', roleKey: 'principal_dg', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
      { stage: 'Director General (DG)', roleKey: 'principal_dg', status: 'Waiting', actor: '—', timestamp: '', remarks: '' },
    ],
    createdAt: 'Today, 09:40 AM',
  },
  {
    id: 'OPS-658',
    source: 'Reactive (Step 1B)',
    block: 'Block A',
    floor: 'Floor 1',
    room: 'Room 102 (Physics Lab)',
    assetId: 'AST-A1-102-L1',
    assetType: 'LED Tube Fixture',
    repairCountAtReport: 1,
    title: 'Lab bench #4 LED tube light flickering',
    description: 'Single LED batten above optical bench 4 flickers continuously.',
    reporter: 'Dr. R. Sen (Faculty)',
    affectedCount: 3,
    urgency: 'Scheduled',
    primaryDept: 'Electrical',
    supportingDepts: [],
    path: 'Path A',
    stage: 'Execution & Live Verification',
    approvalId: 'FAST-TRACK',
    beforePhotoLabel: 'Before_Lab102_LED.jpg',
    afterPhotoLabel: null,
    aiSceneCheck: null,
    register1: null,
    register2: null,
    approvals: [],
    createdAt: 'Yesterday, 04:15 PM',
  },
];
