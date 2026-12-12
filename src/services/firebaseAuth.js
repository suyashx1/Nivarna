import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInAnonymously,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebaseClient';

const DEMO_USER_KEY = 'nivarna_demo_auth_user_v1';

function saveDemoUser(user) {
  try {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

function loadDemoUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function ensureUserProfileDoc(firebaseUser, preferredRole = 'student_faculty', displayNameOverride = '') {
  if (!db || !firebaseUser) return null;
  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data();
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      phoneNumber: firebaseUser.phoneNumber || '',
      displayName: firebaseUser.displayName || data.displayName || 'Campus User',
      photoURL: firebaseUser.photoURL || '',
      isAnonymous: firebaseUser.isAnonymous,
      role: data.role || preferredRole,
      provider: firebaseUser.providerData?.[0]?.providerId || (firebaseUser.isAnonymous ? 'anonymous' : 'firebase'),
    };
  }

  const firestoreDoc = {
    uid: firebaseUser.uid,
    displayName: displayNameOverride || firebaseUser.displayName || 'Campus User',
    role: 'student_faculty',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(userRef, firestoreDoc, { merge: true });
  } catch {
    // Allow graceful fallback if Firestore rules block or offline
  }

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    phoneNumber: firebaseUser.phoneNumber || '',
    displayName: firestoreDoc.displayName,
    photoURL: firebaseUser.photoURL || '',
    isAnonymous: firebaseUser.isAnonymous,
    role: preferredRole || 'student_faculty',
    provider: firebaseUser.providerData?.[0]?.providerId || (firebaseUser.isAnonymous ? 'anonymous' : 'firebase'),
  };
}

export function subscribeToAuth(onUserChange) {
  if (!isFirebaseConfigured || !auth) {
    onUserChange(loadDemoUser());
    return () => {};
  }

  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onUserChange(null);
      return;
    }
    try {
      const profile = await ensureUserProfileDoc(firebaseUser);
      onUserChange(profile);
    } catch {
      onUserChange({
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        phoneNumber: firebaseUser.phoneNumber || '',
        displayName: firebaseUser.displayName || 'Campus User',
        isAnonymous: firebaseUser.isAnonymous,
        role: 'student_faculty',
        provider: 'firebase',
      });
    }
  });
}

export async function loginWithGoogle(role = 'student_faculty') {
  if (!isFirebaseConfigured || !auth) {
    const demo = {
      uid: `demo-google-${role}`,
      displayName: 'Campus Google User',
      email: 'student@campus.edu',
      role,
      provider: 'google.com (demo)',
      isAnonymous: false,
    };
    saveDemoUser(demo);
    return demo;
  }

  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return ensureUserProfileDoc(result.user, role);
}

export async function loginWithEmail(email, password, role = 'student_faculty') {
  if (!isFirebaseConfigured || !auth) {
    const demo = {
      uid: `demo-email-${Date.now()}`,
      displayName: email.split('@')[0] || 'Campus Member',
      email,
      role,
      provider: 'password (demo)',
      isAnonymous: false,
    };
    saveDemoUser(demo);
    return demo;
  }

  const result = await signInWithEmailAndPassword(auth, email, password);
  return ensureUserProfileDoc(result.user, role);
}

export async function registerWithEmail(email, password, displayName, role = 'student_faculty') {
  if (!isFirebaseConfigured || !auth) {
    const demo = {
      uid: `demo-reg-${Date.now()}`,
      displayName: displayName || email.split('@')[0],
      email,
      role,
      provider: 'password (demo)',
      isAnonymous: false,
    };
    saveDemoUser(demo);
    return demo;
  }

  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(result.user, { displayName });
  }
  return ensureUserProfileDoc(result.user, role, displayName);
}

export async function startPhoneOtp(phoneNumber, recaptchaContainerId) {
  if (!isFirebaseConfigured || !auth) {
    return {
      isDemo: true,
      phoneNumber,
      confirm: async (otp) => {
        if (otp !== '123456' && otp.length < 4) {
          throw new Error('Enter demo OTP 123456');
        }
        return {
          uid: `demo-phone-${Date.now()}`,
          phoneNumber,
          displayName: `Phone (${phoneNumber.slice(-4)})`,
          provider: 'phone (demo)',
          isAnonymous: false,
        };
      },
    };
  }

  const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, { size: 'invisible' });
  return signInWithPhoneNumber(auth, phoneNumber, verifier);
}

export async function confirmPhoneOtp(confirmationResult, code, role = 'student_faculty') {
  if (confirmationResult?.isDemo) {
    const user = await confirmationResult.confirm(code);
    const demo = { ...user, role };
    saveDemoUser(demo);
    return demo;
  }

  const result = await confirmationResult.confirm(code);
  return ensureUserProfileDoc(result.user, role, `Phone ${result.user.phoneNumber || ''}`);
}

export async function loginAnonymously() {
  if (!isFirebaseConfigured || !auth) {
    const demo = {
      uid: `demo-anon-${Date.now()}`,
      displayName: 'Anonymous Student',
      role: 'student_faculty',
      provider: 'anonymous (demo)',
      isAnonymous: true,
    };
    saveDemoUser(demo);
    return demo;
  }

  const result = await signInAnonymously(auth);
  return ensureUserProfileDoc(result.user, 'student_faculty', 'Anonymous Student');
}

export async function saveUserRole(uid, role) {
  if (!isFirebaseConfigured || !db) {
    const current = loadDemoUser();
    if (current) {
      const next = { ...current, role };
      saveDemoUser(next);
      return next;
    }
    return null;
  }
  await setDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() }, { merge: true });
  return null;
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) {
    localStorage.removeItem(DEMO_USER_KEY);
    return;
  }
  await signOut(auth);
}
