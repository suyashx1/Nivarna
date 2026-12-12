/**
 * Nivarna — Gemini API Keyword Extraction & Firebase Matching Stub (Frontend-Only)
 *
 * TODO (Backend Integration):
 * Replace `extractKeywordsWithGemini` and `matchPromptAgainstCampusItems` with a
 * call to your Firebase Cloud Function / backend endpoint that invokes the Google
 * Gemini API (e.g., gemini-2.5-flash with structured JSON output) to extract
 * keywords/attributes and query Firestore vector/keyword indexes.
 */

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
    .replace(/[^\w\s-]/g, ' ')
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

/**
 * Simulates Gemini API structured keyword extraction from natural-language user prompts.
 * @param {string} prompt
 */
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

  // Identify primary object noun if present in synonym groups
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

/**
 * Compares extracted Gemini keywords against mock Firebase campus items.
 * @param {string} prompt
 * @param {Array<object>} items
 */
export function matchPromptAgainstCampusItems(prompt, items = []) {
  const extracted = extractKeywordsWithGemini(prompt);

  if (!extracted.tokens.length && !extracted.zone && !extracted.colors.length) {
    return {
      extracted,
      matches: [],
      aiReply:
        'Tell me a little more about the item—such as what it is, its color, or the campus building where you saw or lost it.',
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

      // 1. Primary object / synonym matching (strongest signal)
      if (extracted.primaryItem) {
        const synonyms = expandTokenWithSynonyms(extracted.primaryItem);
        const hit = synonyms.find((syn) => haystack.includes(syn));
        if (hit) {
          score += 45;
          matchedPrimaryItem = true;
          matchedKeywords.add(extracted.primaryItem);
        }
      }

      // 2. Token overlap (excluding pure zone words already scored separately)
      for (const token of extracted.tokens) {
        const synonyms = expandTokenWithSynonyms(token);
        const hit = synonyms.find((syn) => haystack.includes(syn));
        if (hit) {
          score += extracted.colors.includes(token) ? 20 : 12;
          matchedKeywords.add(token);
        }
      }

      // 3. Zone match boost
      if (extracted.zone && item.zone.toLowerCase() === extracted.zone.toLowerCase()) {
        score += 24;
        matchedKeywords.add(item.zone);
      }

      // 4. Complementary Lost <-> Found intent boost
      if (extracted.intent === 'found' && item.type === 'lost') {
        score += 14;
      } else if (extracted.intent === 'lost' && item.type === 'found') {
        score += 14;
      }

      // Penalize candidates that miss the primary requested object type when one was specified
      if (extracted.primaryItem && !matchedPrimaryItem) {
        score = Math.min(score, 35);
      }

      // Cap raw score and map to realistic 0..98% confidence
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
 * Simulates async Gemini API + Firebase query latency for realistic UI feedback.
 */
export async function runAiCampusSearch(prompt, items) {
  await new Promise((resolve) => setTimeout(resolve, 680));
  return matchPromptAgainstCampusItems(prompt, items);
}
