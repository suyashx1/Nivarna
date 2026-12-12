/**
 * Nivarna — Unified Firebase Firestore + Storage Service (with Local Fallback)
 *
 * When VITE_FIREBASE_* env vars are set, reads/writes live Cloud Firestore
 * collections and uploads photos to Firebase Storage.
 * When unconfigured, falls back cleanly to localStorage so the app works
 * immediately without crashing.
 */

import {
  collection,
  doc,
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
    // Ignore storage quota errors
  }
}

function flattenInitialAssets() {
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

export function createCampusItem(payload, reporterUid = 'demo-user') {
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
  const payload = {
    ...item,
    reporterUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'lostFoundItems', item.id), payload);
}

export async function persistItemStatusToFirestore(itemId, status) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'lostFoundItems', itemId), {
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
  if (!isFirebaseConfigured || !db || !user?.uid) {
    return () => {};
  }

  const unsubs = [];

  unsubs.push(
    onSnapshot(
      collection(db, 'lostFoundItems'),
      (snap) => {
        if (!snap.empty) handlers.onItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    )
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'opsTickets'),
      (snap) => {
        if (!snap.empty) handlers.onOpsTickets(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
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
        (snap) => {
          if (!snap.empty) {
            handlers.onGrievances(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        },
        () => {}
      )
    );
  }

  return () => {
    unsubs.forEach((fn) => fn());
  };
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
