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

export async function runAiCampusSearch(prompt, items, opsTickets = []) {
  await new Promise((resolve) => setTimeout(resolve, 650));
  return runUnifiedHelpdeskAi(prompt, { items, opsTickets });
}
