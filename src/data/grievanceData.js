export const INITIAL_ISOLATED_GRIEVANCES = [
  {
    id: 'GRV-901',
    mode: 'True Anonymous',
    receiptCode: 'NVR2-8K4M-7PXQ-38VL',
    category: 'Harassment / Misconduct',
    framework: 'POSH 2015 ICC',
    clockRemainingDays: 84,
    namedPerson: 'Hostel Warden (Block C)',
    coiRouting: {
      excludedAuthorities: ['Hostel Warden (Block C)'],
      assignedAuthority: 'Dr. Kavita Rao (Independent ICC Presiding Officer)',
      coiVerified: true,
    },
    protectedIdentity: 'ANONYMOUS (EXIF & Metadata Stripped)',
    summary: 'Repeated verbal intimidation reported after curfew check near Block C entrance.',
    status: 'Under Independent Review',
    messages: [
      {
        sender: 'Reporter (Anonymous)',
        time: 'Yesterday, 09:10 PM',
        text: 'Submitted report with EXIF-stripped evidence. Requesting neutral inquiry away from hostel chain.',
      },
      {
        sender: 'Independent ICC Presiding Officer',
        time: 'Today, 09:30 AM',
        text: 'Received securely. Hostel Warden has been automatically excluded via COI routing. You may share additional dates here.',
      },
    ],
    auditLog: [
      { timestamp: 'Yesterday, 09:10 PM', actor: 'System Crypto Guard', action: 'Stored in isolated Track 2 vault · EXIF stripped' },
      { timestamp: 'Yesterday, 09:11 PM', actor: 'COI Router', action: 'Excluded Hostel Warden (Block C); routed to ICC Chair' },
      { timestamp: 'Today, 09:30 AM', actor: 'Dr. Kavita Rao (ICC)', action: 'Viewed encrypted record & sent privacy-safe alert' },
    ],
  },
];
