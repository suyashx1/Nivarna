/**
 * Nivarna — Frontend Mock Firebase Store
 *
 * Keeps Lost & Found + Track 1 Campus Operations separate from Track 2
 * Confidential Grievances (`nivarna_grievances_isolated_v1`), matching the
 * strict database isolation model required by the workflow specification.
 */

import { INITIAL_ITEMS, INITIAL_MATCHED_CASES } from '../data/mockCampusData';
import {
  CAMPUS_DIRECTORY,
  INITIAL_OPS_TICKETS,
  INITIAL_PREVENTIVE_SCHEDULE,
  INITIAL_STORES_INVENTORY,
} from '../data/campusOpsData';
import { INITIAL_ISOLATED_GRIEVANCES } from '../data/grievanceData';

const ITEMS_KEY = 'nivarna_demo_items_v1';
const CASES_KEY = 'nivarna_demo_cases_v1';
const OPS_KEY = 'nivarna_campus_ops_v1';
const GRIEVANCE_ISOLATED_KEY = 'nivarna_grievances_isolated_v1';

function readStorage(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in boilerplate mode
  }
}

function flattenInitialAssets() {
  const list = [];
  for (const b of CAMPUS_DIRECTORY) {
    for (const f of b.floors) {
      for (const r of f.rooms) {
        for (const a of r.assets) {
          list.push(a);
        }
      }
    }
  }
  return list;
}

export function loadCampusItems() {
  return readStorage(ITEMS_KEY, INITIAL_ITEMS);
}

export function saveCampusItems(items) {
  writeStorage(ITEMS_KEY, items);
}

export function loadMatchedCases() {
  return readStorage(CASES_KEY, INITIAL_MATCHED_CASES);
}

export function saveMatchedCases(cases) {
  writeStorage(CASES_KEY, cases);
}

export function loadCampusOpsState() {
  return readStorage(OPS_KEY, {
    tickets: INITIAL_OPS_TICKETS,
    schedules: INITIAL_PREVENTIVE_SCHEDULE,
    inventory: INITIAL_STORES_INVENTORY,
    assets: flattenInitialAssets(),
  });
}

export function saveCampusOpsState(state) {
  writeStorage(OPS_KEY, state);
}

export function loadIsolatedGrievances() {
  return readStorage(GRIEVANCE_ISOLATED_KEY, INITIAL_ISOLATED_GRIEVANCES);
}

export function saveIsolatedGrievances(grievances) {
  writeStorage(GRIEVANCE_ISOLATED_KEY, grievances);
}

export function createCampusItem(payload) {
  return {
    id: `NIV-${Math.floor(1050 + Math.random() * 8900)}`,
    status: 'open',
    reportedAt: 'Just now',
    timestamp: Date.now(),
    image: payload.image || pickFallbackImage(payload.category),
    keywords: buildAutoKeywords(payload),
    ...payload,
  };
}

export function updateCampusItemStatus(itemId, status, items) {
  const next = items.map((item) => (item.id === itemId ? { ...item, status } : item));
  saveCampusItems(next);
  return next;
}

function buildAutoKeywords(payload) {
  const combined = `${payload.title || ''} ${payload.color || ''} ${payload.zone || ''} ${payload.description || ''}`
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
  return Array.from(new Set(combined)).slice(0, 10);
}

function pickFallbackImage(category) {
  switch (category) {
    case 'Bottles & Gear':
      return '/items/blue-bottle.svg';
    case 'Electronics':
      return '/items/airpods-pro.svg';
    case 'IDs & Keys':
      return '/items/student-id.svg';
    case 'Bags & Apparel':
      return '/items/red-backpack.svg';
    case 'Study & Eyewear':
      return '/items/black-glasses.svg';
    default:
      return '/items/blue-bottle.svg';
  }
}

export function resetDemoData() {
  const ops = {
    tickets: INITIAL_OPS_TICKETS,
    schedules: INITIAL_PREVENTIVE_SCHEDULE,
    inventory: INITIAL_STORES_INVENTORY,
    assets: flattenInitialAssets(),
  };
  saveCampusItems(INITIAL_ITEMS);
  saveMatchedCases(INITIAL_MATCHED_CASES);
  saveCampusOpsState(ops);
  saveIsolatedGrievances(INITIAL_ISOLATED_GRIEVANCES);

  return {
    items: INITIAL_ITEMS,
    cases: INITIAL_MATCHED_CASES,
    ops,
    grievances: INITIAL_ISOLATED_GRIEVANCES,
  };
}
