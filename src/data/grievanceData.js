export const INITIAL_ISOLATED_GRIEVANCES = [
  {
    id: 'GRV-901',
    mode: 'True Anonymous',
    receiptCode: 'NV7X-4K9M-2P8Q-R3T5',
    category: 'Harassment / Misconduct',
    framework: 'UGC 2023 SGRC / Ombudsperson',
    clockRemainingDays: 12,
    namedPerson: 'Hostel Warden (Block C)',
    coiRouting: {
      excludedAuthorities: ['Hostel Warden (Block C)', 'Hostel Administration Office'],
      assignedAuthority: 'Independent SGRC Ombudsperson Panel',
      coiVerified: true,
    },
    protectedIdentity: 'ANONYMOUS (EXIF & Metadata Stripped)',
    summary:
      'Repeated intimidating late-night room checks and verbal threats when students asked for basic drinking water filter repairs in Block C Hostel.',
    evidencePhotoUrl: '/items/plumbing-leak-real.jpg',
    evidencePhotoLabel: 'Evidence_HostelWater_EXIF_Stripped.jpg',
    status: 'Under Ombudsperson Review',
    messages: [
      {
        sender: 'Reporter (Anonymous)',
        time: 'Today, 10:15 AM',
        text: 'Filed anonymously via True Anonymous Vault. Requested independent review away from Block C warden.',
      },
      {
        sender: 'Independent Grievance Officer',
        time: 'Today, 11:02 AM',
        text: 'Received safely. Block C Warden has been COI-excluded from routing. SGRC Panel scheduled a neutral review on Friday.',
      },
    ],
    auditLog: [
      {
        timestamp: 'Today, 10:15 AM',
        actor: 'Track 2 Crypto Vault',
        action: 'True Anonymous intake logged · Metadata/EXIF stripped',
      },
      {
        timestamp: 'Today, 10:15 AM',
        actor: 'COI Routing Engine',
        action: 'Excluded [Hostel Warden (Block C)] · Assigned Independent SGRC Ombudsperson Panel',
      },
      {
        timestamp: 'Today, 11:02 AM',
        actor: 'Grievance Officer',
        action: 'Reviewed evidence photo and replied via encrypted receipt channel',
      },
    ],
  },
  {
    id: 'GRV-902',
    mode: 'Confidential (Protected ID)',
    receiptCode: 'KP4M-8N2D-9W5L-V6C1',
    category: 'Discrimination / Bias',
    framework: 'UGC 2023 SGRC / Ombudsperson',
    clockRemainingDays: 9,
    namedPerson: 'Mechanical Workshop Instructor',
    coiRouting: {
      excludedAuthorities: ['Mechanical Workshop Instructor', 'Mechanical Department HOD'],
      assignedAuthority: 'University Student Grievance Redressal Committee (SGRC)',
      coiVerified: true,
    },
    protectedIdentity: 'ENCRYPTED (Ananya Verma · Roll 24ME071 — Officer Only)',
    summary:
      'Unfair lab attendance deductions after reporting unsafe exposed switchgear near Bench 3 in Workshop A.',
    evidencePhotoUrl: '/items/electrical-panel-real.jpg',
    evidencePhotoLabel: 'Evidence_Exposed_Panel_WorkshopA.jpg',
    status: 'Evidence Verified · Hearing Scheduled',
    messages: [
      {
        sender: 'Reporter (Protected ID)',
        time: 'Yesterday, 4:20 PM',
        text: 'Attached photo of open electrical panel inside Workshop A; requesting protection against lab grading retaliation.',
      },
      {
        sender: 'Independent Grievance Officer',
        time: 'Yesterday, 5:10 PM',
        text: 'Your identity remains sealed from department instructors. Interim academic safeguard order issued.',
      },
    ],
    auditLog: [
      {
        timestamp: 'Yesterday, 4:20 PM',
        actor: 'Track 2 Crypto Vault',
        action: 'Confidential file sealed (Encrypted Identity)',
      },
      {
        timestamp: 'Yesterday, 4:20 PM',
        actor: 'COI Routing Engine',
        action: 'Excluded [Mechanical Workshop Instructor, Mechanical Department HOD]',
      },
      {
        timestamp: 'Today, 9:30 AM',
        actor: 'Ombudsperson Secretariat',
        action: 'Evidence photo verified and scheduled SGRC safety inspection',
      },
    ],
  },
  {
    id: 'GRV-903',
    mode: 'True Anonymous',
    receiptCode: 'AR9T-3Z7H-6B2F-M4Q8',
    category: 'Bullying / Ragging',
    framework: 'Anti-Ragging Act',
    clockRemainingDays: 5,
    namedPerson: 'None specified',
    coiRouting: {
      excludedAuthorities: [],
      assignedAuthority: 'Anti-Ragging Squad & 24x7 UGC Monitor',
      coiVerified: true,
    },
    protectedIdentity: 'ANONYMOUS (EXIF & Metadata Stripped)',
    summary:
      'Senior hostel group forcing first-year students to stay outside Block B Seminar Hall past 11:30 PM on weekdays.',
    evidencePhotoUrl: '/items/classroom-desk-real.jpg',
    evidencePhotoLabel: 'Evidence_Hall_NightLog.jpg',
    status: 'Resolved · Security Patrol Deployed',
    messages: [
      {
        sender: 'Reporter (Anonymous)',
        time: '2 days ago',
        text: 'Happening near East Wing staircase outside Seminar Hall.',
      },
      {
        sender: 'Independent Grievance Officer',
        time: '1 day ago',
        text: 'Anti-Ragging Squad deployed dedicated night security & CCTV audit. No further incidents reported.',
      },
    ],
    auditLog: [
      {
        timestamp: '2 days ago',
        actor: 'Statutory SLA Monitor',
        action: 'Started 7-day Anti-Ragging Act resolution clock',
      },
      {
        timestamp: '1 day ago',
        actor: 'Anti-Ragging Squad',
        action: 'Patrol logs verified · Status updated to Resolved',
      },
    ],
  },
];
