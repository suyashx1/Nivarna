/**
 * Nivarna — Cloud Firestore + Storage Service (LocalStorage Persistence Fallback)
 *
 * Zero pre-filled fake reports or demo data. All lists start empty until
 * real users create Lost & Found reports, Campus Fixes, Stores Inventory,
 * or Confidential Grievances.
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
import { CAMPUS_DIRECTORY } from '../data/campusOpsData';

const ITEMS_KEY = 'nivarna_items_v2';
const CASES_KEY = 'nivarna_cases_v2';
const OPS_KEY = 'nivarna_campus_ops_v2';
const GRIEVANCE_ISOLATED_KEY = 'nivarna_grievances_isolated_v2';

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

export function loadCampusItems() {
  return readStorage(ITEMS_KEY, []);
}

export function saveCampusItems(items) {
  writeStorage(ITEMS_KEY, items);
}

export function loadMatchedCases() {
  return readStorage(CASES_KEY, []);
}

export function saveMatchedCases(cases) {
  writeStorage(CASES_KEY, cases);
}

export function loadCampusOpsState() {
  return readStorage(OPS_KEY, {
    tickets: [],
    schedules: [],
    inventory: [],
    assets: flattenCampusAssets(),
  });
}

export function saveCampusOpsState(state) {
  writeStorage(OPS_KEY, state);
}

export function loadIsolatedGrievances() {
  return readStorage(GRIEVANCE_ISOLATED_KEY, []);
}

export function saveIsolatedGrievances(grievances) {
  writeStorage(GRIEVANCE_ISOLATED_KEY, grievances);
}

export function createCampusItem(payload, reporterUid = 'anonymous') {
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
      (snap) => handlers.onItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    )
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'opsTickets'),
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
