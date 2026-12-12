import { describe, it, expect } from 'vitest';
import {
  extractKeywordsWithGemini,
  matchPromptAgainstCampusItems,
  runUnifiedHelpdeskAi,
  runAiCampusSearch,
} from './geminiMatcher';
import { createCampusItem } from './firebaseStore';

const SAMPLE_ITEMS = [
  {
    id: 'NIV-TEST-1',
    type: 'lost',
    status: 'open',
    title: 'Blue Insulated Hydro Flask Bottle (32 oz)',
    description: 'Matte cobalt blue stainless steel bottle near quiet reading desk.',
    category: 'Bottles & Gear',
    color: 'blue',
    zone: 'Main Library',
    spotDetail: '2nd Floor Quiet Reading Zone',
    keywords: ['blue', 'bottle', 'flask', 'library'],
    image: '/items/blue-bottle.svg',
  },
  {
    id: 'NIV-TEST-2',
    type: 'lost',
    status: 'open',
    title: 'White AirPods Pro (2nd Gen) in Black Silicone Case',
    description: 'AirPods Pro inside charcoal black silicone case.',
    category: 'Electronics',
    color: 'black',
    zone: 'Engineering Block',
    spotDetail: 'Lab 304',
    keywords: ['airpods', 'earbuds', 'black', 'engineering'],
    image: '/items/airpods-pro.svg',
  },
];

const SAMPLE_OPS = [
  {
    id: 'OPS-TEST-1',
    block: 'Block B',
    floor: 'Floor 2',
    room: 'Washroom (North Wing)',
    assetType: 'Toilet Seat & Flush Valve',
    title: 'Cracked toilet seat & concealed pipe leak inside washroom wall',
    description: 'Water leaking inside washroom wall behind toilet seat.',
    primaryDept: 'Plumbing',
    supportingDepts: ['Civil'],
    path: 'Path B',
    stage: 'Approval Chain',
    approvalId: '#660',
    affectedCount: 2,
  },
];

describe('geminiMatcher', () => {
  it('extracts intent, color, item, and zone from a found-bottle prompt', () => {
    const extracted = extractKeywordsWithGemini('I found a blue bottle near the Main Library');
    expect(extracted.intent).toBe('found');
    expect(extracted.colors).toContain('blue');
    expect(extracted.primaryItem).toBe('bottle');
    expect(extracted.zone).toBe('Main Library');
  });

  it('matches the lost blue bottle when someone reports finding a blue bottle at Main Library', () => {
    const result = matchPromptAgainstCampusItems(
      'Someone found a blue bottle inside Main Library',
      SAMPLE_ITEMS
    );

    expect(result.matches.length).toBeGreaterThan(0);
    expect(result.matches[0].item.id).toBe('NIV-TEST-1');
    expect(result.matches[0].isOppositeReport).toBe(true);
    expect(result.matches[0].confidence).toBeGreaterThanOrEqual(80);
  });

  it('matches AirPods at Engineering Block when user reports losing them', () => {
    const result = matchPromptAgainstCampusItems(
      'I lost my black AirPods near Engineering Block',
      SAMPLE_ITEMS
    );

    expect(result.matches.length).toBeGreaterThan(0);
    expect(result.matches[0].item.id).toBe('NIV-TEST-2');
  });

  it('returns empty matches and helpful message for generic greetings', () => {
    const result = matchPromptAgainstCampusItems('hello', SAMPLE_ITEMS);
    expect(result.matches).toEqual([]);
    expect(result.aiReply.toLowerCase()).toContain('tell me');
  });

  it('routes maintenance complaints in unified helpdesk AI to Track 1 ops tickets', () => {
    const res = runUnifiedHelpdeskAi('Washroom toilet seat cracked in Block B Floor 2', {
      items: SAMPLE_ITEMS,
      opsTickets: SAMPLE_OPS,
    });
    expect(res.domain).toBe('track1');
    expect(res.opsMatches.length).toBeGreaterThan(0);
    expect(res.opsMatches[0].ticket.id).toBe('OPS-TEST-1');
  });

  it('routes sensitive harassment or ragging prompts to Track 2 isolated grievance vault', () => {
    const res = runUnifiedHelpdeskAi('How do I file an anonymous harassment grievance?', {
      items: SAMPLE_ITEMS,
      opsTickets: SAMPLE_OPS,
    });
    expect(res.domain).toBe('track2');
    expect(res.aiReply.toLowerCase()).toContain('isolated');
  });
});

describe('firebaseStore', () => {
  it('creates a campus item with generated ID and auto-extracted keywords', () => {
    const item = createCampusItem({
      type: 'lost',
      title: 'Green Umbrella',
      color: 'green',
      category: 'Bags & Apparel',
      zone: 'Student Union',
      description: 'Foldable green umbrella left by cafe door',
      reporterName: 'Test Student',
      contactHint: 'test@campus.edu',
    });

    expect(item.id).toMatch(/^NIV-\d+$/);
    expect(item.status).toBe('open');
    expect(item.keywords).toContain('green');
    expect(item.keywords).toContain('umbrella');
    expect(item.image).toBe('/items/red-backpack-real.jpg');
  });

  it('resolves status across items, matchedCases, opsTickets, and grievances', async () => {
    const claimedItems = [{ ...SAMPLE_ITEMS[0], status: 'claimed' }];
    const res = await runAiCampusSearch(
      'Is my blue bottle near Main Library claimed yet?',
      claimedItems,
      SAMPLE_OPS,
      {
        matchedCases: [
          {
            id: 'CASE-1',
            title: 'Blue Bottle Main Library',
            status: 'Verified & Reunited',
          },
        ],
        grievances: [
          {
            id: 'GRV-901',
            receiptCode: 'ABCD-1234-EFGH-5678',
            category: 'Hostel Issue',
            status: 'Resolved',
            summary: 'Resolved cleanly',
          },
        ],
      }
    );

    expect(res.resolutionStatus).toBe('resolved');
    expect(res.matches[0].item.id).toBe('NIV-TEST-1');
    expect(res.matchedCases.length).toBeGreaterThan(0);
    expect(res.suggestedActions.length).toBeGreaterThan(0);
  });
});
