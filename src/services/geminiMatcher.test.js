import { describe, it, expect } from 'vitest';
import {
  extractKeywordsWithGemini,
  matchPromptAgainstCampusItems,
  runUnifiedHelpdeskAi,
} from './geminiMatcher';
import { createCampusItem } from './firebaseStore';
import { INITIAL_ITEMS } from '../data/mockCampusData';
import { INITIAL_OPS_TICKETS } from '../data/campusOpsData';

describe('geminiMatcher', () => {
  it('extracts intent, color, item, and zone from a found-bottle prompt', () => {
    const extracted = extractKeywordsWithGemini('I found a blue bottle near the Main Library');
    expect(extracted.intent).toBe('found');
    expect(extracted.colors).toContain('blue');
    expect(extracted.primaryItem).toBe('bottle');
    expect(extracted.zone).toBe('Main Library');
  });

  it('matches the lost blue Hydro Flask when someone reports finding a blue bottle at Main Library', () => {
    const result = matchPromptAgainstCampusItems(
      'Someone found a blue bottle inside Main Library',
      INITIAL_ITEMS
    );

    expect(result.matches.length).toBeGreaterThan(0);
    expect(result.matches[0].item.id).toBe('NIV-1042');
    expect(result.matches[0].isOppositeReport).toBe(true);
    expect(result.matches[0].confidence).toBeGreaterThanOrEqual(80);
    expect(result.aiReply).toContain('I found this bottle reported as lost on Nivarna');
  });

  it('matches AirPods at Engineering Block when user reports losing them', () => {
    const result = matchPromptAgainstCampusItems(
      'I lost my black AirPods near Engineering Block',
      INITIAL_ITEMS
    );

    expect(result.matches.length).toBeGreaterThan(0);
    expect(result.matches[0].item.id).toBe('NIV-1039');
  });

  it('returns empty matches and helpful message for empty or generic prompts', () => {
    const result = matchPromptAgainstCampusItems('hello', INITIAL_ITEMS);
    expect(result.matches).toEqual([]);
    expect(result.aiReply.toLowerCase()).toContain('tell me');
  });

  it('routes maintenance complaints in unified helpdesk AI to Track 1 ops tickets', () => {
    const res = runUnifiedHelpdeskAi('Washroom toilet seat cracked in Block B Floor 2', {
      items: INITIAL_ITEMS,
      opsTickets: INITIAL_OPS_TICKETS,
    });
    expect(res.domain).toBe('track1');
    expect(res.opsMatches.length).toBeGreaterThan(0);
    expect(res.opsMatches[0].ticket.id).toBe('OPS-660');
  });

  it('routes sensitive harassment or ragging prompts to Track 2 isolated grievance vault', () => {
    const res = runUnifiedHelpdeskAi('How do I file an anonymous harassment grievance?', {
      items: INITIAL_ITEMS,
      opsTickets: INITIAL_OPS_TICKETS,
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
    expect(item.image).toBe('/items/red-backpack.svg');
  });
});
