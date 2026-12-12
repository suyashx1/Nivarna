/**
 * Nivarna — Unified AI Helpdesk Router, Gemini Keyword Extraction & Matching Stub
 *
 * Preserves Lost & Found matching (`matchPromptAgainstCampusItems`) and extends it
 * across the General College Helpdesk pillars from the JanaSetu Master Workflow:
 *  - Track 1: Campus Operations, Maintenance Faults & Two-Register Approvals
 *  - Track 2: Confidential & True Anonymous Student Grievances (Strictly Isolated)
 *  - Lost & Found: Campus Item Recovery
 */

import { proposeAiTriage } from './campusOpsEngine';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'by', 'near', 'around', 'from', 'inside',
  'this', 'that', 'is', 'was', 'were', 'are', 'i', 'me', 'my', 'we', 'someone',
  'somebody', 'has', 'have', 'had', 'please', 'help', 'find', 'looking', 'for',
  'with', 'and', 'or', 'of', 'to', 'area', 'campus', 'block', 'something', 'item',
  'thing', 'there', 'here', 'it', 'its', 'just', 'today', 'yesterday',
  'hello', 'hi', 'hey', 'yo', 'thanks', 'thank',
]);

const COLOR_WORDS = [
  'blue', 'cobalt', 'navy', 'black', 'charcoal', 'white', 'silver', 'red',
  'crimson', 'cyan', 'green', 'yellow', 'pink', 'gold', 'orange', 'grey', 'gray',
];

const SYNONYM_GROUPS = [
  ['bottle', 'water bottle', 'flask', 'hydro', 'hydroflask', 'thermos', 'sipper'],
  ['airpods', 'earbuds', 'earphones', 'headphones', 'buds', 'pod'],
  ['charger', 'adapter', 'cable', 'usb-c', 'magsafe', 'powerbrick', 'macbook'],
  ['id', 'card', 'lanyard', 'badge', 'smartcard', 'pass'],
  ['backpack', 'bag', 'rucksack', 'knapsack', 'nike'],
  ['glasses', 'eyeglasses', 'specs', 'spectacles', 'frames'],
  ['calculator', 'calc', 'casio', 'scientific'],
  ['keys', 'keychain', 'keyring', 'fob', 'key', 'nfc'],
];

const ZONE_ALIASES = [
  { zone: 'Main Library', aliases: ['main library', 'library', 'lib', 'reading zone', 'study desk'] },
  { zone: 'Engineering Block', aliases: ['engineering block', 'engineering', 'eng', 'circuits lab', 'lab', 'lecture hall'] },
  { zone: 'Student Union', aliases: ['student union', 'union', 'lounge', 'coffee kiosk', 'student affairs'] },
  { zone: 'Central Cafeteria', aliases: ['central cafeteria', 'cafeteria', 'canteen', 'cafe', 'juice bar', 'dining'] },
  { zone: 'Sports Complex', aliases: ['sports complex', 'sports', 'court', 'basketball', 'gym', 'bleachers'] },
  { zone: 'Hostel Quad', aliases: ['hostel quad', 'hostel', 'dorm', 'residence', 'gatehouse'] },
];

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\w\s#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandTokenWithSynonyms(token) {
  for (const group of SYNONYM_GROUPS) {
    if (group.includes(token)) {
      return group;
    }
  }
  return [token];
}

export function extractKeywordsWithGemini(prompt) {
  const normalized = normalizeText(prompt);
  const words = normalized ? normalized.split(' ') : [];

  let intent = 'search';
  if (/\b(found|picked up|turned in|spotted|discovered)\b/.test(normalized)) {
    intent = 'found';
  } else if (/\b(lost|missing|misplaced|dropped|left behind|cant find|can't find|looking for)\b/.test(normalized)) {
    intent = 'lost';
  }

  let detectedZone = null;
  for (const entry of ZONE_ALIASES) {
    if (entry.aliases.some((alias) => normalized.includes(alias))) {
      detectedZone = entry.zone;
      break;
    }
  }

  const detectedColors = COLOR_WORDS.filter((color) => words.includes(color));

  const meaningfulTokens = words.filter(
    (word) =>
      word.length > 1 &&
      !STOP_WORDS.has(word) &&
      !['found', 'lost', 'missing', 'misplaced', 'dropped', 'spotted'].includes(word)
  );

  let primaryItem = null;
  for (const token of meaningfulTokens) {
    const group = expandTokenWithSynonyms(token);
    if (group.length > 1) {
      primaryItem = group[0];
      break;
    }
  }

  const keywordSet = new Set();
  for (const color of detectedColors) keywordSet.add(color);
  if (primaryItem) keywordSet.add(primaryItem);
  for (const token of meaningfulTokens) {
    if (keywordSet.size >= 7) break;
    keywordSet.add(token);
  }
  if (detectedZone) keywordSet.add(detectedZone);

  return {
    intent,
    primaryItem,
    colors: detectedColors,
    zone: detectedZone,
    tokens: meaningfulTokens,
    keywords: Array.from(keywordSet),
  };
}

export function matchPromptAgainstCampusItems(prompt, items = []) {
  const extracted = extractKeywordsWithGemini(prompt);

  if (!extracted.tokens.length && !extracted.zone && !extracted.colors.length) {
    return {
      extracted,
      matches: [],
      aiReply:
        'Tell me a little more—you can ask about a campus maintenance fix, file a confidential grievance, or search for a lost or found item.',
    };
  }

  const scored = items
    .map((item) => {
      const haystack = normalizeText(
        `${item.title} ${item.description} ${item.category} ${item.color} ${item.zone} ${item.spotDetail} ${(item.keywords || []).join(' ')}`
      );

      let score = 0;
      const matchedKeywords = new Set();
      let matchedPrimaryItem = false;

      if (extracted.primaryItem) {
        const synonyms = expandTokenWithSynonyms(extracted.primaryItem);
        const hit = synonyms.find((syn) => haystack.includes(syn));
        if (hit) {
          score += 45;
          matchedPrimaryItem = true;
          matchedKeywords.add(extracted.primaryItem);
        }
      }

      for (const token of extracted.tokens) {
        const synonyms = expandTokenWithSynonyms(token);
        const hit = synonyms.find((syn) => haystack.includes(syn));
        if (hit) {
          score += extracted.colors.includes(token) ? 20 : 12;
          matchedKeywords.add(token);
        }
      }

      if (extracted.zone && item.zone.toLowerCase() === extracted.zone.toLowerCase()) {
        score += 24;
        matchedKeywords.add(item.zone);
      }

      if (extracted.intent === 'found' && item.type === 'lost') {
        score += 14;
      } else if (extracted.intent === 'lost' && item.type === 'found') {
        score += 14;
      }

      if (extracted.primaryItem && !matchedPrimaryItem) {
        score = Math.min(score, 35);
      }

      const confidence = Math.min(98, Math.round(score));

      return {
        item,
        confidence,
        matchedPrimaryItem,
        matchedKeywords: Array.from(matchedKeywords),
        isOppositeReport:
          (extracted.intent === 'found' && item.type === 'lost') ||
          (extracted.intent === 'lost' && item.type === 'found'),
      };
    })
    .filter((entry) => entry.confidence >= 40)
    .sort((a, b) => {
      if (b.matchedPrimaryItem !== a.matchedPrimaryItem) {
        return Number(b.matchedPrimaryItem) - Number(a.matchedPrimaryItem);
      }
      if (b.confidence !== a.confidence) {
        return b.confidence - a.confidence;
      }
      return Number(b.isOppositeReport) - Number(a.isOppositeReport);
    })
    .slice(0, 3);

  const top = scored[0];
  let aiReply = '';

  if (!top) {
    aiReply =
      `I scanned the campus Firebase index for [${extracted.keywords.join(', ')}], but didn't find an active match yet. You can publish this right away so students nearby get notified.`;
  } else if (extracted.intent === 'found' && top.item.type === 'lost') {
    const noun = extracted.primaryItem || 'item';
    aiReply = `I found this ${noun} reported as lost on Nivarna! Here is the information (${top.confidence}% keyword match):`;
  } else if (extracted.intent === 'lost' && top.item.type === 'found') {
    const noun = extracted.primaryItem || 'item';
    aiReply = `Good news — someone already found a matching ${noun} on campus! Here is the information (${top.confidence}% keyword match):`;
  } else {
    aiReply = `I found ${scored.length} campus ${scored.length === 1 ? 'record' : 'records'} matching your description (${top.confidence}% top match):`;
  }

  return {
    extracted,
    matches: scored,
    aiReply,
  };
}

/**
 * Unified General College Helpdesk AI Router (Lost & Found + Track 1 Ops + Track 2 Grievances).
 */
export function runUnifiedHelpdeskAi(prompt, { items = [], opsTickets = [] } = {}) {
  const normalized = normalizeText(prompt);
  const extracted = extractKeywordsWithGemini(prompt);

  // 1. Check Track 2: Confidential Student Grievance intents (strictly isolated)
  if (
    /\b(grievance|harass|ragging|bully|misconduct|discriminat|retaliat|anonymous|posh|icc|ugc|ombuds|warden|misbehave|assault|abuse)\b/.test(
      normalized
    )
  ) {
    return {
      domain: 'track2',
      extracted: { ...extracted, intent: 'grievance' },
      matches: [],
      opsMatches: [],
      triageProposal: null,
      aiReply:
        'This sounds like a sensitive student grievance. Track 2 is strictly isolated from general maintenance dashboards—you can submit with Protected Identity or True Anonymous mode (EXIF stripped + 16-character receipt code) with automatic Conflict-of-Interest routing.',
    };
  }

  // 2. Check Track 1: Campus Operations, Maintenance, Fixes, Approvals
  const isOpsQuery =
    /\b(fan|toilet|seat|flush|tap|pipe|leak|broken|crack|spark|light|led|ac|hvac|bench|projector|washroom|wall|ceiling|repair|fix|mainten|approval|#660|ops-|register|stores|bulk|inspection|tod-fod|malba|complaint)\b/.test(
      normalized
    );

  if (isOpsQuery && !extracted.primaryItem) {
    const tokens = extracted.tokens.filter((t) => t.length > 2);
    const opsMatches = opsTickets
      .map((ticket) => {
        const hay = normalizeText(
          `${ticket.id} ${ticket.approvalId || ''} ${ticket.title} ${ticket.description} ${ticket.block} ${ticket.floor} ${ticket.room} ${ticket.assetType} ${ticket.primaryDept} ${ticket.supportingDepts.join(' ')}`
        );
        const hits = tokens.filter((t) => hay.includes(t));
        return { ticket, hits };
      })
      .filter((entry) => entry.hits.length >= 2 || /#660|ops-660|ops-661|ops-658/.test(normalized))
      .sort((a, b) => b.hits.length - a.hits.length)
      .slice(0, 2);

    const triageProposal = proposeAiTriage(prompt, '');

    if (opsMatches.length > 0) {
      const top = opsMatches[0].ticket;
      return {
        domain: 'track1',
        extracted: { ...extracted, intent: 'campus-ops' },
        matches: [],
        opsMatches,
        triageProposal,
        aiReply: `I found ${opsMatches.length} active Track 1 maintenance/project ${opsMatches.length === 1 ? 'record' : 'records'} (${top.id}${top.approvalId ? ` · Approval ${top.approvalId}` : ''}). You can "+1" if you're affected or inspect its workflow:`,
      };
    }

    return {
      domain: 'track1',
      extracted: { ...extracted, intent: 'campus-ops' },
      matches: [],
      opsMatches: [],
      triageProposal,
      aiReply: `I ran Assistive AI Triage for your campus maintenance issue: ${triageProposal.primaryDept}${triageProposal.supportingDepts.length ? ` + ${triageProposal.supportingDepts.join(' + ')}` : ''} (${triageProposal.urgency} · ${triageProposal.requiresTwoRegisterPathB ? 'Path B Two-Register' : 'Path A Fast Track'}). Open Campus Ops to check duplicates and submit:`,
    };
  }

  // 3. Default / Lost & Found Item Recovery
  const lf = matchPromptAgainstCampusItems(prompt, items);
  return {
    domain: 'lost_found',
    ...lf,
    opsMatches: [],
    triageProposal: null,
  };
}

export async function runAiCampusSearch(
  prompt,
  items = [],
  opsTickets = [],
  options = {}
) {
  const {
    matchedCases = [],
    grievances = [],
    currentUser = null,
    currentRole = null,
    imageBase64 = null,
    imageMimeType = 'image/jpeg',
    history = [],
  } = options;

  const fallback = runUnifiedHelpdeskAi(prompt, { items, opsTickets });

  // Also enrich deterministic fallback with matchedCases & authorized grievances
  const normPrompt = normalizeText(prompt);
  const localGrievanceMatches = (grievances || []).filter((g) => {
    const hay = normalizeText(
      `${g.id} ${g.receiptCode} ${g.category} ${g.status} ${g.summary}`
    );
    return (
      (g.receiptCode && normPrompt.includes(g.receiptCode.toLowerCase())) ||
      (g.id && normPrompt.includes(g.id.toLowerCase())) ||
      fallback.extracted.tokens.filter((t) => t.length > 2).some((t) => hay.includes(t))
    );
  });

  const localCaseMatches = (matchedCases || []).filter((c) => {
    const hay = normalizeText(`${c.id} ${c.title} ${c.status}`);
    return (
      (c.id && normPrompt.includes(c.id.toLowerCase())) ||
      fallback.extracted.tokens.filter((t) => t.length > 2).some((t) => hay.includes(t))
    );
  });

  const baseResult = {
    ...fallback,
    usedGemini: false,
    resolutionStatus: inferLocalResolutionStatus(fallback, localCaseMatches, localGrievanceMatches),
    matchedCases: localCaseMatches.slice(0, 3),
    grievanceMatches: localGrievanceMatches.slice(0, 3),
    suggestedActions: buildDefaultActions(fallback.domain, currentRole),
  };

  if (typeof fetch !== 'function' || typeof window === 'undefined') {
    return baseResult;
  }

  try {
    const dbContext = buildCompactDbContext({
      items,
      matchedCases,
      opsTickets,
      grievances,
      currentUser,
      currentRole,
    });

    const systemInstruction = [
      'You are Nivarna AI, the unified campus helpdesk assistant backed by Firebase Firestore.',
      'Your job is to:',
      '1) Compare the user query (and optional photo) against ALL provided live database records (`lostFoundItems`, `matchedCases`, `opsTickets`, and authorized `isolatedGrievances`).',
      '2) Explicitly tell the user whether their item, repair ticket, or complaint is RESOLVED (e.g. claimed, reunited, Closed) or still IN PROGRESS / OPEN / NOT FOUND YET, citing exact IDs and current status.',
      '3) Help the user navigate and use every feature of Nivarna: Ask AI, Repairs (Campus Ops / approvals / verification), Private Complaints (Track 2 confidential/anonymous with 16-char receipt code), Matches, Lost & Found, and Locations.',
      '4) Format `aiReply` cleanly for scannable reading: start with a 1-sentence direct summary, then use concise bullet points (`- **Label:** details`) or numbered steps (`1. **Step:** details`) and short `### Headings` when covering multiple items or features. Wrap exact IDs/codes in backticks (e.g. `OPS-101`). Never dump a single unformatted wall of text.',
      '5) NEVER invent or fabricate database IDs, ticket numbers, or statuses not present in the JSON context.',
      'Return ONLY valid JSON matching this schema:',
      '{',
      '  "domain": "lost_found" | "track1" | "track2" | "help",',
      '  "intent": "found" | "lost" | "status_check" | "repair_report" | "grievance" | "help",',
      '  "resolutionStatus": "resolved" | "in_progress" | "open" | "not_found" | "info",',
      '  "aiReply": "well-structured markdown string with short intro + bullet/numbered points",',
      '  "keywords": ["string"],',
      '  "zone": "string or null",',
      '  "primaryItem": "string or null",',
      '  "colors": ["string"],',
      '  "matchedItemIds": ["exact id from lostFoundItems"],',
      '  "matchedOpsIds": ["exact id from opsTickets"],',
      '  "matchedCaseIds": ["exact id from matchedCases"],',
      '  "matchedGrievanceIds": ["exact id from isolatedGrievances"],',
      '  "suggestedActions": [{ "label": "string", "section": "ai|ops|grievances|matches|browse|zones", "prefillReport": false }]',
      '}',
    ].join('\n');

    const recentHistory = (history || [])
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
      .join('\n');

    const userParts = [
      {
        text: [
          recentHistory ? `Recent chat:\n${recentHistory}\n` : '',
          `Live User & Database Context (JSON):\n${JSON.stringify(dbContext)}`,
          `\nCurrent User Query: ${prompt}`,
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ];

    if (imageBase64) {
      userParts.push({
        inlineData: {
          mimeType: imageMimeType || 'image/jpeg',
          data: imageBase64,
        },
      });
    }

    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: userParts }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      }),
    });

    if (!res.ok) {
      return baseResult;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = parseGeminiJson(rawText);
    if (!parsed || typeof parsed.aiReply !== 'string') {
      return baseResult;
    }

    const itemById = new Map(items.map((i) => [i.id, i]));
    const opsById = new Map(opsTickets.map((t) => [t.id, t]));
    const caseById = new Map(matchedCases.map((c) => [c.id, c]));
    const grievanceById = new Map(grievances.map((g) => [g.id, g]));

    const geminiItems = (parsed.matchedItemIds || [])
      .map((id) => itemById.get(id))
      .filter(Boolean)
      .map((item) => ({
        item,
        confidence: 92,
        matchedPrimaryItem: true,
        matchedKeywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
        isOppositeReport:
          (parsed.intent === 'found' && item.type === 'lost') ||
          (parsed.intent === 'lost' && item.type === 'found'),
      }));

    const mergedMatches = mergeItemMatches(geminiItems, fallback.matches);

    const geminiOps = (parsed.matchedOpsIds || [])
      .map((id) => opsById.get(id))
      .filter(Boolean)
      .map((ticket) => ({ ticket, hits: parsed.keywords || [] }));
    const mergedOps = mergeByTicketId(geminiOps, fallback.opsMatches);

    const geminiCases = (parsed.matchedCaseIds || [])
      .map((id) => caseById.get(id))
      .filter(Boolean);
    const mergedCases = mergeObjectList(geminiCases, localCaseMatches);

    const geminiGrievances = (parsed.matchedGrievanceIds || [])
      .map((id) => grievanceById.get(id))
      .filter(Boolean);
    const mergedGrievances = mergeObjectList(geminiGrievances, localGrievanceMatches);

    const allowedSections = currentRole?.allowedSections || [
      'ai',
      'ops',
      'grievances',
      'matches',
      'browse',
      'zones',
    ];
    const validActions = Array.isArray(parsed.suggestedActions)
      ? parsed.suggestedActions
          .filter(
            (a) =>
              a &&
              typeof a.label === 'string' &&
              (a.prefillReport || allowedSections.includes(a.section))
          )
          .slice(0, 3)
      : [];

    const domain = ['lost_found', 'track1', 'track2', 'help'].includes(parsed.domain)
      ? parsed.domain
      : fallback.domain;

    return {
      domain,
      usedGemini: true,
      resolutionStatus: parsed.resolutionStatus || baseResult.resolutionStatus,
      extracted: {
        intent: parsed.intent || fallback.extracted.intent,
        primaryItem: parsed.primaryItem ?? fallback.extracted.primaryItem,
        colors: Array.isArray(parsed.colors) ? parsed.colors : fallback.extracted.colors,
        zone: parsed.zone ?? fallback.extracted.zone,
        tokens: fallback.extracted.tokens,
        keywords:
          Array.isArray(parsed.keywords) && parsed.keywords.length
            ? parsed.keywords
            : fallback.extracted.keywords,
      },
      matches: mergedMatches,
      opsMatches: mergedOps,
      matchedCases: mergedCases,
      grievanceMatches: mergedGrievances,
      triageProposal:
        domain === 'track1' ? fallback.triageProposal || proposeAiTriage(prompt, '') : null,
      aiReply: parsed.aiReply.trim(),
      suggestedActions: validActions.length
        ? validActions
        : buildDefaultActions(domain, currentRole),
    };
  } catch {
    return baseResult;
  }
}

function buildCompactDbContext({
  items,
  matchedCases,
  opsTickets,
  grievances,
  currentUser,
  currentRole,
}) {
  const uid = currentUser?.uid || '';
  return {
    user: {
      name: currentUser?.displayName || currentUser?.email || 'Campus Member',
      role: currentRole?.id || 'student_faculty',
      roleLabel: currentRole?.label || 'Student / Faculty',
      allowedSections: currentRole?.allowedSections || [
        'ai',
        'ops',
        'grievances',
        'matches',
        'browse',
        'zones',
      ],
    },
    counts: {
      lostFoundItems: items.length,
      matchedCases: matchedCases.length,
      opsTickets: opsTickets.length,
      isolatedGrievances: grievances.length,
    },
    lostFoundItems: items.slice(0, 40).map((i) => ({
      id: i.id,
      type: i.type,
      status: i.status,
      title: i.title,
      category: i.category,
      color: i.color,
      zone: i.zone,
      spotDetail: i.spotDetail,
      description: i.description,
      reportedAt: i.reportedAt,
      isMine: Boolean(uid && i.reporterUid === uid),
    })),
    matchedCases: matchedCases.slice(0, 20).map((c) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      confidence: c.confidence,
      lostItemId: c.lostItemId,
      foundItemId: c.foundItemId,
    })),
    opsTickets: opsTickets.slice(0, 40).map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      block: t.block,
      floor: t.floor,
      room: t.room,
      primaryDept: t.primaryDept,
      path: t.path,
      stage: t.stage,
      approvalId: t.approvalId || null,
      afterPhotoLabel: t.afterPhotoLabel || null,
      affectedCount: t.affectedCount,
      isMine: Boolean(uid && t.reporterUid === uid),
    })),
    isolatedGrievances: grievances.slice(0, 20).map((g) => ({
      id: g.id,
      receiptCode: g.receiptCode,
      category: g.category,
      framework: g.framework,
      status: g.status,
      clockRemainingDays: g.clockRemainingDays,
      mode: g.mode,
    })),
  };
}

function parseGeminiJson(text) {
  if (!text) return null;
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function mergeItemMatches(primary, secondary) {
  const seen = new Set();
  const out = [];
  for (const m of [...primary, ...secondary]) {
    if (!m?.item?.id || seen.has(m.item.id)) continue;
    seen.add(m.item.id);
    out.push(m);
  }
  return out.slice(0, 4);
}

function mergeByTicketId(primary, secondary) {
  const seen = new Set();
  const out = [];
  for (const m of [...primary, ...secondary]) {
    if (!m?.ticket?.id || seen.has(m.ticket.id)) continue;
    seen.add(m.ticket.id);
    out.push(m);
  }
  return out.slice(0, 3);
}

function mergeObjectList(primary, secondary) {
  const seen = new Set();
  const out = [];
  for (const row of [...primary, ...secondary]) {
    if (!row?.id || seen.has(row.id)) continue;
    seen.add(row.id);
    out.push(row);
  }
  return out.slice(0, 3);
}

function inferLocalResolutionStatus(fallback, caseMatches, grievanceMatches) {
  const hasResolved =
    fallback.matches?.some((m) => m.item?.status === 'claimed') ||
    fallback.opsMatches?.some((m) => m.ticket?.stage === 'Closed') ||
    caseMatches.some((c) => c.status === 'Verified & Reunited') ||
    grievanceMatches.some((g) => /resolved|closed/i.test(g.status || ''));

  if (hasResolved) return 'resolved';

  const hasAny =
    fallback.matches?.length > 0 ||
    fallback.opsMatches?.length > 0 ||
    caseMatches.length > 0 ||
    grievanceMatches.length > 0;

  return hasAny ? 'in_progress' : 'not_found';
}

function buildDefaultActions(domain, currentRole) {
  const allowed = new Set(
    currentRole?.allowedSections || ['ai', 'ops', 'grievances', 'matches', 'browse', 'zones']
  );
  const actions = [];
  if (domain === 'track1' && allowed.has('ops')) {
    actions.push({ label: 'Open Repairs', section: 'ops', prefillReport: false });
  } else if (domain === 'track2' && allowed.has('grievances')) {
    actions.push({ label: 'Open Private Complaints', section: 'grievances', prefillReport: false });
  } else {
    if (allowed.has('browse')) {
      actions.push({ label: 'Browse Lost & Found', section: 'browse', prefillReport: false });
    }
    if (allowed.has('matches')) {
      actions.push({ label: 'View Matches', section: 'matches', prefillReport: false });
    }
  }
  return actions;
}
