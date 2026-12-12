/**
 * Nivarna — User-Scoped Cloud Firestore + Storage Service + Demo Showcase Store
 *
 * - Authenticated users (`uid` present) persist in UID-namespaced local caches
 *   and real Cloud Firestore / Storage.
 * - Guest / showcase mode (`!uid`) uses pre-populated demo data with real photos
 *   across Lost & Found, Campus Repairs (Track 1), and Confidential Complaints (Track 2).
 */

import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebaseClient';
import { INITIAL_ITEMS, INITIAL_MATCHED_CASES } from '../data/mockCampusData';
import {
  CAMPUS_DIRECTORY,
  INITIAL_OPS_TICKETS,
  INITIAL_PREVENTIVE_SCHEDULE,
  INITIAL_STORES_INVENTORY,
} from '../data/campusOpsData';
import { INITIAL_ISOLATED_GRIEVANCES } from '../data/grievanceData';

const TRACK1_OPS_ROLES = new Set([
  'technician',
  'dept_head',
  'stores_manager',
  'budget_investigation',
  'principal_dg',
]);

const LOST_FOUND_STAFF_ROLES = new Set(['technician', 'dept_head', 'principal_dg']);
const DEMO_STORAGE_KEY = 'nivarna_demo_showcase_v4';

function userKey(prefix, uid) {
  return uid ? `${prefix}_${uid}` : '';
}

function readUserStorage(prefix, uid, fallback) {
  const key = userKey(prefix, uid);
  if (!key) return fallback;
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeUserStorage(prefix, uid, value) {
  const key = userKey(prefix, uid);
  if (!key) return;
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function flattenCampusAssets() {
  const list = [];
  for (const b of CAMPUS_DIRECTORY) {
    for (const f of b.floors) {
      for (const r of f.rooms) {
        for (const a of r.assets) {
          list.push({ ...a, block: b.block, floor: f.floor, room: r.room });
        }
      }
    }
  }
  return list;
}

export function createEmptyOpsState() {
  return {
    tickets: [],
    schedules: [],
    inventory: [],
    assets: flattenCampusAssets(),
  };
}

export function createDefaultDemoState() {
  return {
    items: [...INITIAL_ITEMS],
    matchedCases: [...INITIAL_MATCHED_CASES],
    opsState: {
      tickets: [...INITIAL_OPS_TICKETS],
      schedules: [...INITIAL_PREVENTIVE_SCHEDULE],
      inventory: [...INITIAL_STORES_INVENTORY],
      assets: flattenCampusAssets(),
    },
    grievances: [...INITIAL_ISOLATED_GRIEVANCES],
  };
}

export function loadDemoState() {
  const fresh = createDefaultDemoState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fresh;
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : fresh.items,
      matchedCases: Array.isArray(parsed.matchedCases) ? parsed.matchedCases : fresh.matchedCases,
      opsState: parsed.opsState || fresh.opsState,
      grievances: Array.isArray(parsed.grievances) ? parsed.grievances : fresh.grievances,
    };
  } catch {
    return fresh;
  }
}

export function saveDemoState(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetDemoData() {
  const fresh = createDefaultDemoState();
  saveDemoState(fresh);
  return fresh;
}

export function loadCampusItems(uid) {
  return readUserStorage('nivarna_items_v3', uid, []);
}

export function saveCampusItems(items, uid) {
  writeUserStorage('nivarna_items_v3', uid, items);
}

export function loadMatchedCases(uid) {
  return readUserStorage('nivarna_cases_v3', uid, []);
}

export function saveMatchedCases(cases, uid) {
  writeUserStorage('nivarna_cases_v3', uid, cases);
}

export function loadCampusOpsState(uid) {
  return readUserStorage('nivarna_campus_ops_v3', uid, createEmptyOpsState());
}

export function saveCampusOpsState(state, uid) {
  writeUserStorage('nivarna_campus_ops_v3', uid, state);
}

export function loadIsolatedGrievances(uid) {
  return readUserStorage('nivarna_grievances_v3', uid, []);
}

export function saveIsolatedGrievances(grievances, uid) {
  writeUserStorage('nivarna_grievances_v3', uid, grievances);
}

export function createCampusItem(payload, reporterUid) {
  return {
    id: `NIV-${Math.floor(1050 + Math.random() * 8900)}`,
    status: 'open',
    reportedAt: 'Just now',
    timestamp: Date.now(),
    reporterUid,
    image: payload.image || pickFallbackImage(payload.category),
    keywords: buildAutoKeywords(payload),
    ...payload,
  };
}

export function updateCampusItemStatus(itemId, status, items, uid) {
  const next = items.map((item) => (item.id === itemId ? { ...item, status } : item));
  if (uid) saveCampusItems(next, uid);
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

export function pickFallbackImage(category) {
  switch (category) {
    case 'Bottles & Gear':
      return '/items/blue-bottle-real.jpg';
    case 'Electronics':
      return '/items/airpods-real.jpg';
    case 'IDs & Keys':
      return '/items/student-id-real.jpg';
    case 'Bags & Apparel':
      return '/items/red-backpack-real.jpg';
    case 'Study & Eyewear':
      return '/items/black-glasses-real.jpg';
    default:
      return '/items/blue-bottle-real.jpg';
  }
}

export async function uploadCampusImage(file, folderPath) {
  if (!file) return '';
  if (!isFirebaseConfigured || !storage) {
    return URL.createObjectURL(file);
  }
  const safeName = file.name.replace(/[^\w.-]/g, '_');
  const fileRef = ref(storage, `${folderPath}/${Date.now()}_${safeName}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

export async function persistItemToFirestore(item, uid) {
  if (!isFirebaseConfigured || !db || !uid) return;
  await setDoc(doc(db, 'lostFoundItems', item.id), {
    ...item,
    reporterUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function persistItemStatusToFirestore(itemId, status) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'lostFoundItems', itemId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function persistMatchedCaseToFirestore(matchedCase, uid) {
  if (!isFirebaseConfigured || !db || !uid) return;
  await setDoc(doc(db, 'matchedCases', matchedCase.id), {
    ...matchedCase,
    reporterUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function persistMatchedCaseStatusToFirestore(caseId, status) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'matchedCases', caseId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function persistOpsTicketToFirestore(ticket, uid) {
  if (!isFirebaseConfigured || !db || !uid) return;
  await setDoc(doc(db, 'opsTickets', ticket.id), {
    ...ticket,
    reporterUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function incrementOpsTicketInFirestore(ticketId) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'opsTickets', ticketId), {
    affectedCount: increment(1),
    updatedAt: serverTimestamp(),
  });
}

export async function updateOpsTicketInFirestore(ticket) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'opsTickets', ticket.id), {
    stage: ticket.stage,
    approvals: ticket.approvals,
    approvalId: ticket.approvalId || null,
    afterPhotoLabel: ticket.afterPhotoLabel || null,
    aiSceneCheck: ticket.aiSceneCheck || null,
    register1: ticket.register1 || null,
    register2: ticket.register2 || null,
    path: ticket.path,
    updatedAt: serverTimestamp(),
  });
}

export async function persistGrievanceToFirestore(grievance, uid) {
  if (!isFirebaseConfigured || !db || !uid) return;
  await setDoc(doc(db, 'isolatedGrievances', grievance.id), {
    ...grievance,
    reporterUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateGrievanceLogsInFirestore(grievance) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'isolatedGrievances', grievance.id), {
    status: grievance.status,
    messages: grievance.messages,
    auditLog: grievance.auditLog,
    updatedAt: serverTimestamp(),
  });
}

export function subscribeFirestoreCollections(user, handlers) {
  if (!isFirebaseConfigured || !db || !user?.uid || !user?.emailVerified) {
    return () => {};
  }

  const unsubs = [];

  unsubs.push(
    onSnapshot(
      collection(db, 'lostFoundItems'),
      (snap) => handlers.onItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    )
  );

  const casesQuery = LOST_FOUND_STAFF_ROLES.has(user.role)
    ? collection(db, 'matchedCases')
    : query(collection(db, 'matchedCases'), where('reporterUid', '==', user.uid));

  unsubs.push(
    onSnapshot(
      casesQuery,
      (snap) => handlers.onMatchedCases?.(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    )
  );

  const opsQuery = TRACK1_OPS_ROLES.has(user.role)
    ? collection(db, 'opsTickets')
    : query(collection(db, 'opsTickets'), where('reporterUid', '==', user.uid));

  unsubs.push(
    onSnapshot(
      opsQuery,
      (snap) => handlers.onOpsTickets(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    )
  );

  if (user.role === 'grievance_officer' || user.role === 'student_faculty') {
    const gQuery =
      user.role === 'grievance_officer'
        ? collection(db, 'isolatedGrievances')
        : query(collection(db, 'isolatedGrievances'), where('reporterUid', '==', user.uid));

    unsubs.push(
      onSnapshot(
        gQuery,
        (snap) => handlers.onGrievances(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      )
    );
  }

  return () => {
    unsubs.forEach((fn) => fn());
  };
}

function mergeById(primary = [], fallback = []) {
  const map = new Map();
  for (const row of fallback) {
    if (row?.id) map.set(row.id, row);
  }
  for (const row of primary) {
    if (row?.id) map.set(row.id, row);
  }
  return Array.from(map.values());
}

/**
 * Fetches fresh user-scoped Firestore records on demand before Gemini compares
 * them against a chatbot query, falling back cleanly to current local state.
 */
export async function fetchLiveDatabaseSnapshotForAi(
  user,
  fallback = { items: [], matchedCases: [], opsTickets: [], grievances: [] }
) {
  if (!isFirebaseConfigured || !db || !user?.uid || !user?.emailVerified) {
    return fallback;
  }

  try {
    const casesQuery = LOST_FOUND_STAFF_ROLES.has(user.role)
      ? collection(db, 'matchedCases')
      : query(collection(db, 'matchedCases'), where('reporterUid', '==', user.uid));

    const opsQuery = TRACK1_OPS_ROLES.has(user.role)
      ? collection(db, 'opsTickets')
      : query(collection(db, 'opsTickets'), where('reporterUid', '==', user.uid));

    const queries = [getDocs(collection(db, 'lostFoundItems')), getDocs(casesQuery), getDocs(opsQuery)];

    if (user.role === 'grievance_officer' || user.role === 'student_faculty') {
      const gQuery =
        user.role === 'grievance_officer'
          ? collection(db, 'isolatedGrievances')
          : query(collection(db, 'isolatedGrievances'), where('reporterUid', '==', user.uid));
      queries.push(getDocs(gQuery));
    }

    const snapshots = await Promise.all(queries);
    const items = snapshots[0].docs.map((d) => ({ id: d.id, ...d.data() }));
    const matchedCases = snapshots[1].docs.map((d) => ({ id: d.id, ...d.data() }));
    const opsTickets = snapshots[2].docs.map((d) => ({ id: d.id, ...d.data() }));
    const grievances = snapshots[3]
      ? snapshots[3].docs.map((d) => ({ id: d.id, ...d.data() }))
      : fallback.grievances || [];

    return {
      items: mergeById(items, fallback.items),
      matchedCases: mergeById(matchedCases, fallback.matchedCases),
      opsTickets: mergeById(opsTickets, fallback.opsTickets),
      grievances: mergeById(grievances, fallback.grievances),
    };
  } catch {
    return fallback;
  }
}
