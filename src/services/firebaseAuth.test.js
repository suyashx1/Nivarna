import { describe, it, expect, beforeEach } from 'vitest';
import {
  normalizeEmail,
  isValidEmailFormat,
  hashEmail,
  formatExistingAccountMessage,
  formatFirebaseAuthError,
} from './firebaseAuth';
import {
  loadCampusItems,
  saveCampusItems,
  loadIsolatedGrievances,
  saveIsolatedGrievances,
} from './firebaseStore';

describe('Firebase Auth helpers & per-user storage isolation', () => {
  it('normalizes and validates email addresses consistently', () => {
    expect(normalizeEmail('  Student@Campus.EDU ')).toBe('student@campus.edu');
    expect(isValidEmailFormat('student@campus.edu')).toBe(true);
    expect(isValidEmailFormat('not-an-email')).toBe(false);
  });

  it('produces identical 64-char SHA-256 hashes for case variants of an email', async () => {
    const h1 = await hashEmail('Alice@Campus.edu');
    const h2 = await hashEmail('  alice@campus.edu ');
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
    expect(/^[a-f0-9]{64}$/.test(h1)).toBe(true);
  });

  it('tells existing Google and Email users to sign in instead of signing up', () => {
    expect(formatExistingAccountMessage(['google.com'])).toContain(
      'sign in with Google instead of signing up'
    );
    expect(formatExistingAccountMessage(['password'])).toContain(
      'sign in instead of signing up'
    );
    expect(
      formatFirebaseAuthError({ code: 'auth/email-already-in-use' }, 'signup')
    ).toContain('sign in instead of signing up');
  });

  it('isolates cached items and grievances strictly per user UID', () => {
    const storeMap = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
        setItem: (k, v) => storeMap.set(k, v),
      },
    };

    saveCampusItems([{ id: 'NIV-1001', title: 'Bottle' }], 'uid_user_a');
    saveIsolatedGrievances([{ id: 'GRV-901', summary: 'Private' }], 'uid_user_a');

    expect(loadCampusItems('uid_user_a')).toHaveLength(1);
    expect(loadCampusItems('uid_user_b')).toHaveLength(0);
    expect(loadIsolatedGrievances('uid_user_a')).toHaveLength(1);
    expect(loadIsolatedGrievances('uid_user_b')).toHaveLength(0);
  });
});
