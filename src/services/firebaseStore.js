/**
 * Nivarna — Frontend Mock Firebase Store
 *
 * Persists demo Lost/Found items and Matched Cases in localStorage so users can
 * report new items, claim matches, and immediately test AI matching in the UI.
 *
 * TODO (Backend Integration):
 * Swap these functions with Firebase v10+ Modular SDK calls:
 *   - getFirestore(app), collection(db, 'items'), addDoc, onSnapshot, updateDoc
 *   - getStorage(app), ref, uploadBytes, getDownloadURL
 */

import { INITIAL_ITEMS, INITIAL_MATCHED_CASES } from '../data/mockCampusData';

const ITEMS_KEY = 'nivarna_demo_items_v1';
const CASES_KEY = 'nivarna_demo_cases_v1';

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

export function createCampusItem(payload) {
  const newItem = {
    id: `NIV-${Math.floor(1050 + Math.random() * 8900)}`,
    status: 'open',
    reportedAt: 'Just now',
    timestamp: Date.now(),
    image: payload.image || pickFallbackImage(payload.category),
    keywords: buildAutoKeywords(payload),
    ...payload,
  };
  return newItem;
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
  saveCampusItems(INITIAL_ITEMS);
  saveMatchedCases(INITIAL_MATCHED_CASES);
  return {
    items: INITIAL_ITEMS,
    cases: INITIAL_MATCHED_CASES,
  };
}
